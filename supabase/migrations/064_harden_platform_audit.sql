alter table public.platform_audit_events
  alter column actor_profile_id drop not null,
  add column if not exists request_id text,
  add column if not exists actor_name text,
  add column if not exists retention_until timestamptz;

alter table public.platform_audit_events
  drop constraint if exists platform_audit_action_check,
  add constraint platform_audit_action_check check (
    action in (
      'coach_invitation_provisioned',
      'coach_invitation_provision_failed',
      'coach_invitation_resend_failed',
      'coach_invitation_resend_succeeded',
      'coach_invitation_cancel_failed',
      'coach_invitation_cancel_succeeded',
      'coach_invitation_accepted',
      'coach_invitation_accept_failed',
      'personalized_invitation_accepted',
      'personalized_invitation_accept_failed',
      'coach_status_updated',
      'coach_status_update_failed',
      'platform_invitation_expired'
    )
  ),
  add constraint platform_audit_request_id_length
    check (request_id is null or (char_length(request_id) between 8 and 128)),
  add constraint platform_audit_actor_name_length
    check (actor_name is null or char_length(actor_name) <= 120);

alter table public.platform_audit_events
  alter column retention_until set default (pg_catalog.now() + interval '365 days');

update public.platform_audit_events
set retention_until = pg_catalog.now() + interval '365 days'
where retention_until is null;

alter table public.platform_audit_events
  alter column retention_until set not null;

create index if not exists platform_audit_events_action_created_at_idx
  on public.platform_audit_events (action, created_at desc);
create index if not exists platform_audit_events_request_id_idx
  on public.platform_audit_events (request_id)
  where request_id is not null;

create or replace function public.prevent_platform_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception using errcode = '42501', message = 'platform_audit_events_append_only';
end;
$$;

revoke all on function public.prevent_platform_audit_mutation() from public, anon, authenticated;

drop trigger if exists platform_audit_events_append_only_update on public.platform_audit_events;
create trigger platform_audit_events_append_only_update
before update on public.platform_audit_events
for each row execute function public.prevent_platform_audit_mutation();

drop trigger if exists platform_audit_events_append_only_delete on public.platform_audit_events;
create trigger platform_audit_events_append_only_delete
before delete on public.platform_audit_events
for each row execute function public.prevent_platform_audit_mutation();

create or replace function public.record_platform_audit_event(
  p_actor_profile_id uuid,
  p_tenant_id uuid,
  p_action text,
  p_target_type text,
  p_target_id text default null,
  p_metadata jsonb default '{}'::jsonb,
  p_request_id text default null,
  p_actor_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
volatile
as $$
declare
  v_event_id uuid;
  v_actor_role public.app_role;
  v_actor_status public.profile_status;
  v_actor_tenant_id uuid;
  v_actor_name text;
begin
  if p_action not in (
    'coach_invitation_provisioned',
    'coach_invitation_provision_failed',
    'coach_invitation_resend_failed',
    'coach_invitation_resend_succeeded',
    'coach_invitation_cancel_failed',
    'coach_invitation_cancel_succeeded',
    'coach_invitation_accepted',
    'coach_invitation_accept_failed',
    'personalized_invitation_accepted',
    'personalized_invitation_accept_failed',
    'coach_status_updated',
    'coach_status_update_failed',
    'platform_invitation_expired'
  ) then
    raise exception using errcode = '22023', message = 'invalid_audit_action';
  end if;

  if p_target_type is null or btrim(p_target_type) = '' then
    raise exception using errcode = '22023', message = 'invalid_audit_target';
  end if;

  if p_metadata is null or jsonb_typeof(p_metadata) <> 'object' then
    raise exception using errcode = '22023', message = 'invalid_audit_metadata';
  end if;

  if p_request_id is not null and char_length(p_request_id) not between 8 and 128 then
    raise exception using errcode = '22023', message = 'invalid_audit_request_id';
  end if;

  if p_actor_profile_id is not null then
    select role, status, tenant_id, full_name
      into v_actor_role, v_actor_status, v_actor_tenant_id, v_actor_name
    from public.profiles
    where id = p_actor_profile_id;

    if not found
      or v_actor_role is distinct from 'super_admin'
      or v_actor_status is distinct from 'ACTIVE'
      or v_actor_tenant_id is not null
    then
      raise exception using errcode = '42501', message = 'super_admin_required';
    end if;
  end if;

  if p_tenant_id is not null and not exists (
    select 1 from public.tenants where id = p_tenant_id
  ) then
    raise exception using errcode = '22023', message = 'invalid_audit_tenant';
  end if;

  insert into public.platform_audit_events (
    actor_profile_id,
    actor_name,
    tenant_id,
    action,
    target_type,
    target_id,
    metadata,
    request_id,
    retention_until
  ) values (
    p_actor_profile_id,
    coalesce(nullif(btrim(p_actor_name), ''), v_actor_name),
    p_tenant_id,
    p_action,
    btrim(p_target_type),
    nullif(p_target_id, ''),
    p_metadata,
    p_request_id,
    pg_catalog.now() + interval '365 days'
  )
  returning id into v_event_id;

  return v_event_id;
end;
$$;

revoke all on function public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb, text, text) to service_role;

comment on table public.platform_audit_events is
  'Append-only operational audit events. Service-role functions write verified, safe events; authenticated super-admins have read-only access. Events retain 365 days by default.';
