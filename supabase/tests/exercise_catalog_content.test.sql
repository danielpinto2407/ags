begin;

create extension if not exists pgtap with schema extensions;
select extensions.plan(10);

select extensions.is(
  (select count(*)::integer from public.exercise_catalog where archived_at is null),
  115,
  'the shared catalog exposes the curated 115 exercises'
);

select extensions.is(
  (select count(*)::integer from public.exercise_catalog
   where archived_at is null
     and ('OTHER' = any (equipment) or 'MACHINE' = any (equipment) or movement_pattern in ('OTHER', 'LOCOMOTION'))),
  0,
  'catalog exercises use specific equipment and movement patterns'
);

select extensions.is(
  (select count(*)::integer
   from public.exercise_catalog as catalog, pg_catalog.unnest(catalog.equipment) as item(code)
   where not exists (select 1 from public.equipment_catalog as equipment where equipment.code = item.code)),
  0,
  'every catalog equipment value is a canonical code'
);

select extensions.is(
  (select count(*)::integer
   from public.tenants as tenant
   cross join public.equipment_catalog as equipment
   where not exists (
     select 1 from public.tenant_equipment_options as option
     where option.tenant_id = tenant.id and option.equipment_code = equipment.code
   )),
  0,
  'every gym has an option linked to every canonical equipment code'
);

select extensions.is(
  (select id::text from public.exercise_catalog where catalog_key = 'hip-thrust-barbell'),
  'b2000000-0000-4000-8000-000000000001',
  'catalog keys that already existed keep their id'
);

select extensions.is(
  (select id from public.exercise_catalog where catalog_key = 'kettlebell-swing'),
  pg_catalog.md5('ags-exercise-catalog:kettlebell-swing')::uuid,
  'new catalog keys get the same deterministic id in every environment'
);

select extensions.throws_ok(
  $$insert into public.exercise_catalog (
    catalog_key, name, focus, primary_muscles, equipment, movement_pattern, difficulty, instructions
  ) values (
    'unknown-equipment-fixture', 'Unknown Equipment', 'LOWER_BODY', array['quadriceps'],
    array['TREADMILL'], 'SQUAT', 'BEGINNER', 'Fixture instructions'
  )$$,
  '23503', 'exercise_catalog_equipment_unknown',
  'catalog rejects equipment that is not a canonical code'
);

insert into public.tenants (id, name, subdomain, status)
values ('ec000000-0000-4000-8000-000000000001', 'Catalog Equipment Gym', 'catalog-equipment', 'ACTIVE');
insert into auth.users (id, email)
values ('ec100000-0000-4000-8000-000000000001', 'catalog-equipment-admin@example.test');
insert into public.profiles (id, tenant_id, role, status, full_name)
values ('ec100000-0000-4000-8000-000000000001', null, 'super_admin', 'ACTIVE', 'Catalog Equipment Admin');

set local role authenticated;
select set_config('request.jwt.claim.sub', 'ec100000-0000-4000-8000-000000000001', true);

select extensions.lives_ok(
  $$update public.tenant_equipment_options set name = 'Smith del segundo piso'
    where tenant_id = 'ec000000-0000-4000-8000-000000000001' and equipment_code = 'SMITH_MACHINE'$$,
  'superadmin can rename a catalog-linked option'
);

select extensions.is(
  (select equipment_code from public.tenant_equipment_options
   where tenant_id = 'ec000000-0000-4000-8000-000000000001' and name = 'Smith del segundo piso'),
  'SMITH_MACHINE',
  'renaming keeps the canonical code'
);

select extensions.throws_ok(
  $$update public.tenant_equipment_options set equipment_code = 'BARBELL'
    where tenant_id = 'ec000000-0000-4000-8000-000000000001' and equipment_code = 'SMITH_MACHINE'$$,
  '42501', null,
  'clients cannot change the canonical code of an option'
);

select * from extensions.finish();
rollback;
