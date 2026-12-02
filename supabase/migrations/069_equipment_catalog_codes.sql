begin;

-- Canonical equipment shared by the exercise catalog and every gym. Codes are stable identifiers;
-- each gym may rename its own option without breaking the link to catalog exercises.
create table public.equipment_catalog (
  code text primary key check (code ~ '^[A-Z][A-Z0-9_]*$'),
  default_name text not null unique
    check (
      pg_catalog.char_length(pg_catalog.btrim(default_name)) between 1 and 80
      and pg_catalog.btrim(default_name) = default_name
    ),
  position integer not null unique check (position >= 1),
  created_at timestamptz not null default pg_catalog.now()
);

insert into public.equipment_catalog (code, default_name, position)
values
  ('DUMBBELLS', 'Mancuernas', 1),
  ('BARBELL', 'Barra', 2),
  ('MACHINE', 'Máquina', 3),
  ('CABLE', 'Polea', 4),
  ('BANDS', 'Bandas', 5),
  ('BODYWEIGHT', 'Peso corporal', 6),
  ('BENCH', 'Banco', 7),
  ('KETTLEBELL', 'Kettlebell', 8),
  ('SMITH_MACHINE', 'Máquina Smith', 9),
  ('STEP_BOX', 'Cajón o step', 10),
  ('DIP_BARS', 'Paralelas', 11),
  ('PULL_UP_BAR', 'Barra de dominadas', 12),
  ('LANDMINE', 'Landmine', 13),
  ('ANKLE_STRAP', 'Tobillera', 14),
  ('LEG_PRESS', 'Prensa de piernas', 15),
  ('HACK_SQUAT', 'Hack squat', 16),
  ('LEG_EXTENSION', 'Extensión de cuádriceps', 17),
  ('LYING_LEG_CURL', 'Curl femoral acostado', 18),
  ('SEATED_LEG_CURL', 'Curl femoral sentado', 19),
  ('HIP_ADDUCTOR_ABDUCTOR', 'Aductores y abductores', 20),
  ('SEATED_CALF_RAISE', 'Pantorrilla sentado', 21),
  ('ROMAN_CHAIR', 'Banco romano', 22),
  ('REVERSE_HYPER', 'Hiperextensión inversa', 23),
  ('OTHER', 'Otro', 24);

alter table public.equipment_catalog enable row level security;
revoke all on table public.equipment_catalog from public, anon, authenticated;
grant select on table public.equipment_catalog to authenticated;
grant all on table public.equipment_catalog to service_role;

create policy equipment_catalog_select_active_users
  on public.equipment_catalog
  for select
  to authenticated
  using ((select private.current_profile_is_active()));

comment on table public.equipment_catalog is
  'Canonical equipment codes used by exercise_catalog.equipment and linked from every gym equipment option.';

alter table public.tenant_equipment_options
  add column equipment_code text references public.equipment_catalog (code) on delete restrict;

create unique index tenant_equipment_options_tenant_code_unique
  on public.tenant_equipment_options (tenant_id, equipment_code)
  where equipment_code is not null;

comment on column public.tenant_equipment_options.equipment_code is
  'Stable canonical code for options that represent catalog equipment; null for gym-specific custom equipment. Clients cannot change it.';

-- Clients manage names, order and archive state only; the canonical link is owned by migrations.
revoke insert, update on table public.tenant_equipment_options from authenticated;
grant insert (tenant_id, name, position, archived_at) on table public.tenant_equipment_options to authenticated;
grant update (name, position, archived_at) on table public.tenant_equipment_options to authenticated;

-- Link existing options by their default name (or a known alias), one option per gym and code.
with aliases (alias, code) as (
  select pg_catalog.lower(default_name), code from public.equipment_catalog
  union all
  values ('smith', 'SMITH_MACHINE')
),
candidates as (
  select distinct on (option.tenant_id, aliases.code) option.id, aliases.code
  from public.tenant_equipment_options as option
  join aliases on aliases.alias = pg_catalog.lower(pg_catalog.btrim(option.name))
  where option.equipment_code is null
  order by option.tenant_id, aliases.code, (option.archived_at is null) desc, option.position
)
update public.tenant_equipment_options as option
set equipment_code = candidates.code
from candidates
where option.id = candidates.id;

-- Gym exercises that stored a linked option by its name now store the stable code.
update public.tenant_exercises as exercise
set equipment = (
  select pg_catalog.array_agg(coalesce(option.equipment_code, item.value) order by item.ordinality)
  from pg_catalog.unnest(exercise.equipment) with ordinality as item(value, ordinality)
  left join public.tenant_equipment_options as option
    on option.tenant_id = exercise.tenant_id
    and option.name = item.value
    and option.equipment_code is not null
)
where exists (
  select 1
  from pg_catalog.unnest(exercise.equipment) as item(value)
  join public.tenant_equipment_options as option
    on option.tenant_id = exercise.tenant_id
    and option.name = item.value
    and option.equipment_code is not null
);

-- Options matched through an alias (for example "Smith") adopt the canonical name when it is free.
update public.tenant_equipment_options as option
set name = equipment.default_name
from public.equipment_catalog as equipment
where option.equipment_code = equipment.code
  and pg_catalog.lower(pg_catalog.btrim(option.name)) <> pg_catalog.lower(equipment.default_name)
  and not exists (
    select 1
    from public.tenant_equipment_options as other
    where other.tenant_id = option.tenant_id
      and other.name = equipment.default_name
  );

-- Every gym gets every canonical option it does not have yet, appended after its current list.
insert into public.tenant_equipment_options (tenant_id, name, position, equipment_code)
select
  tenant.id,
  equipment.default_name,
  coalesce((
    select max(existing.position)
    from public.tenant_equipment_options as existing
    where existing.tenant_id = tenant.id
  ), 0) + pg_catalog.row_number() over (partition by tenant.id order by equipment.position),
  equipment.code
from public.tenants as tenant
cross join public.equipment_catalog as equipment
where not exists (
  select 1
  from public.tenant_equipment_options as existing
  where existing.tenant_id = tenant.id
    and existing.equipment_code = equipment.code
);

create or replace function private.seed_default_tenant_equipment_options()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.tenant_equipment_options (tenant_id, name, position, equipment_code)
  select new.id, equipment.default_name, equipment.position, equipment.code
  from public.equipment_catalog as equipment
  order by equipment.position
  on conflict do nothing;
  return new;
end;
$$;

revoke all on function private.seed_default_tenant_equipment_options() from public, anon, authenticated;

create function private.validate_exercise_catalog_equipment()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1
    from pg_catalog.unnest(new.equipment) as item(code)
    where not exists (
      select 1 from public.equipment_catalog as equipment where equipment.code = item.code
    )
  ) then
    raise exception using errcode = '23503', message = 'exercise_catalog_equipment_unknown';
  end if;
  return new;
end;
$$;

revoke all on function private.validate_exercise_catalog_equipment() from public, anon, authenticated;

create trigger exercise_catalog_validate_equipment
  before insert or update of equipment on public.exercise_catalog
  for each row execute function private.validate_exercise_catalog_equipment();

commit;
