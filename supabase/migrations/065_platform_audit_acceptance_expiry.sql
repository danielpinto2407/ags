create or replace function public.record_platform_audit_event(
  p_actor_profile_id uuid,
  p_tenant_id uuid,
  p_action text,
  p_target_type text,
  p_target_id text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language sql
security definer
set search_path = ''
stable
as $$
  select public.record_platform_audit_event(
    p_actor_profile_id,
    p_tenant_id,
    p_action,
    p_target_type,
    p_target_id,
    p_metadata,
    null,
    null
  );
$$;

revoke all on function public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.record_platform_audit_event(uuid, uuid, text, text, text, jsonb) to service_role;

create or replace function public.expire_coach_invitations()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  with expired as (
    update public.tenant_invitations as i
    set status = 'EXPIRED'
    where i.invitation_kind = 'coach_admin'
      and i.status = 'PENDING'
      and i.expires_at <= pg_catalog.now()
    returning i.id, i.tenant_id
  )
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
  )
  select
    null,
    'Sistema',
    expired.tenant_id,
    'platform_invitation_expired',
    'coach_invitation',
    expired.id::text,
    jsonb_build_object('reason', 'expires_at_elapsed'),
    'expiry-cleanup-' || replace(expired.id::text, '-', ''),
    pg_catalog.now() + interval '365 days'
  from expired;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.expire_coach_invitations() from public, anon, authenticated;
grant execute on function public.expire_coach_invitations() to service_role;

create or replace function public.list_platform_audit_events(
  p_tenant_id uuid default null,
  p_action text default null,
  p_request_id text default null,
  p_limit integer default 100
)
returns table (
  id uuid,
  created_at timestamptz,
  actor_profile_id uuid,
  actor_name text,
  tenant_id uuid,
  tenant_name text,
  action text,
  target_type text,
  target_id text,
  metadata jsonb,
  request_id text,
  retention_until timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    event.id,
    event.created_at,
    event.actor_profile_id,
    event.actor_name,
    event.tenant_id,
    tenant.name,
    event.action,
    event.target_type,
    event.target_id,
    event.metadata,
    event.request_id,
    event.retention_until
  from public.platform_audit_events as event
  left join public.tenants as tenant on tenant.id = event.tenant_id
  where private.current_profile_role() = 'super_admin'
    and (p_tenant_id is null or event.tenant_id = p_tenant_id)
    and (p_action is null or event.action = p_action)
    and (p_request_id is null or event.request_id ilike '%' || btrim(p_request_id) || '%')
  order by event.created_at desc
  limit greatest(1, least(coalesce(p_limit, 100), 250));
$$;

revoke all on function public.list_platform_audit_events(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.list_platform_audit_events(uuid, text, text, integer) to authenticated;
