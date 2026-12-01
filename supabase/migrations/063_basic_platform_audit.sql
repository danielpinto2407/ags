create table if not exists public.platform_audit_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default pg_catalog.now(),
  actor_profile_id uuid not null references public.profiles(id),
  tenant_id uuid references public.tenants(id),
  action text not null
    constraint platform_audit_action_check check (
      action in (
        'coach_invitation_provisioned',
        'coach_invitation_provision_failed',
        'coach_invitation_resend_failed',
        'coach_invitation_resend_succeeded',
        'coach_invitation_cancel_failed',
        'coach_invitation_cancel_succeeded',
        'coach_status_updated',
        'coach_status_update_failed',
        'platform_invitation_expired'
      )
    ),
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb
    constraint platform_audit_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index if not exists platform_audit_events_created_at_idx
  on public.platform_audit_events (created_at desc);
create index if not exists platform_audit_events_tenant_created_at_idx
  on public.platform_audit_events (tenant_id, created_at desc);
create index if not exists platform_audit_events_actor_created_at_idx
  on public.platform_audit_events (actor_profile_id, created_at desc);

alter table public.platform_audit_events enable row level security;
revoke all on table public.platform_audit_events from public, anon, authenticated;

drop policy if exists platform_audit_events_super_admin_select on public.platform_audit_events;
create policy platform_audit_events_super_admin_select
  on public.platform_audit_events
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles as actor
      where actor.id = (select auth.uid())
        and actor.role = 'super_admin'
        and actor.status = 'ACTIVE'
        and actor.tenant_id is null
    )
  );

grant select on table public.platform_audit_events to authenticated;

drop function if exists public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb);
create or replace function public.record_platform_audit_event(
  p_actor_profile_id uuid,
  p_tenant_id uuid,
  p_action text,
  p_target_type text,
  p_target_id text default null,
  p_metadata jsonb default '{}'::jsonb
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
begin
  if p_action not in (
    'coach_invitation_provisioned',
    'coach_invitation_resend_failed',
    'coach_invitation_resend_succeeded',
    'coach_invitation_cancel_failed',
    'coach_invitation_cancel_succeeded',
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

  select role, status, tenant_id
    into v_actor_role, v_actor_status, v_actor_tenant_id
  from public.profiles
  where id = p_actor_profile_id;

  if not found
    or v_actor_role is distinct from 'super_admin'
    or v_actor_status is distinct from 'ACTIVE'
    or v_actor_tenant_id is not null
  then
    raise exception using errcode = '42501', message = 'super_admin_required';
  end if;

  if p_tenant_id is not null and not exists (
    select 1 from public.tenants where id = p_tenant_id
  ) then
    raise exception using errcode = '22023', message = 'invalid_audit_tenant';
  end if;

  insert into public.platform_audit_events (
    actor_profile_id,
    tenant_id,
    action,
    target_type,
    target_id,
    metadata
  ) values (
    p_actor_profile_id,
    p_tenant_id,
    p_action,
    btrim(p_target_type),
    nullif(p_target_id, ''),
    p_metadata
  )
  returning id into v_event_id;

  return v_event_id;
end;
$$;

revoke all on function public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb) to service_role;

comment on table public.platform_audit_events is
  'Append-only operational audit events for trusted super-admin and platform actions. Direct inserts and updates are not granted to browser roles.';
