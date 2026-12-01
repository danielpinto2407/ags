begin;

create extension if not exists pgtap with schema extensions;
select extensions.plan(12);

insert into public.tenants (id, name, subdomain, status)
values
  ('a3000000-0000-4000-8000-000000000001', 'Audit Gym', 'audit-gym', 'ACTIVE'),
  ('a3000000-0000-4000-8000-000000000002', 'Audit Other Gym', 'audit-other-gym', 'ACTIVE');

insert into auth.users (id, email)
values
  ('a3100000-0000-4000-8000-000000000001', 'audit-super@example.test'),
  ('a3100000-0000-4000-8000-000000000002', 'audit-coach@example.test');

insert into public.profiles (id, tenant_id, role, status, full_name)
values
  ('a3100000-0000-4000-8000-000000000001', null, 'super_admin', 'ACTIVE', 'Audit Super'),
  ('a3100000-0000-4000-8000-000000000002', 'a3000000-0000-4000-8000-000000000001', 'coach_admin', 'ACTIVE', 'Audit Coach');

select extensions.lives_ok(
  $$select public.record_platform_audit_event(
    'a3100000-0000-4000-8000-000000000001',
    'a3000000-0000-4000-8000-000000000001',
    'coach_invitation_resend_succeeded',
    'coach_invitation',
    'a3200000-0000-4000-8000-000000000001',
    '{"resend_count":1}'::jsonb,
    'audit-request-001',
    'Audit Super'
  );$$,
  'active platform super-admin can record a correlated safe audit event'
);

select extensions.is(
  (select action::text from public.platform_audit_events
   where target_id = 'a3200000-0000-4000-8000-000000000001'),
  'coach_invitation_resend_succeeded',
  'audit event action is persisted'
);

select extensions.lives_ok(
  $$select public.record_platform_audit_event(
    null,
    'a3000000-0000-4000-8000-000000000001',
    'coach_invitation_accepted',
    'coach_invitation',
    'a3200000-0000-4000-8000-000000000002',
    '{"error_code":"none"}'::jsonb,
    'audit-request-002',
    'Accepted Coach'
  );$$,
  'acceptance action can be recorded without a super-admin actor'
);

select extensions.throws_ok(
  $$select public.record_platform_audit_event(
    'a3100000-0000-4000-8000-000000000002',
    'a3000000-0000-4000-8000-000000000001',
    'coach_status_updated',
    'coach_profile',
    'a3100000-0000-4000-8000-000000000002',
    '{}'::jsonb,
    'audit-request-003',
    'Audit Coach'
  );$$,
  '42501', 'super_admin_required',
  'coach cannot record platform audit events'
);

select extensions.throws_ok(
  $$select public.record_platform_audit_event(
    'a3100000-0000-4000-8000-000000000001',
    'a3000000-0000-4000-8000-000000000001',
    'invalid_action',
    'coach_invitation',
    null,
    '{}'::jsonb,
    'audit-request-004',
    'Audit Super'
  );$$,
  '22023', 'invalid_audit_action',
  'unknown audit actions are rejected'
);

select extensions.is(
  (select retention_until > pg_catalog.now() + interval '364 days' and retention_until <= pg_catalog.now() + interval '366 days'
   from public.platform_audit_events
   where target_id = 'a3200000-0000-4000-8000-000000000001'),
  true,
  'audit events receive a one-year retention horizon'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', 'a3100000-0000-4000-8000-000000000001', true);
select extensions.is(
  (select count(*)::integer from public.platform_audit_events),
  2,
  'active super-admin can read audit events'
);

select extensions.is(
  (select count(*)::integer from public.list_platform_audit_events(null, 'coach_invitation_accepted', 'audit-request-002', 100)),
  1,
  'super-admin can filter audit events by action and request ID'
);

select set_config('request.jwt.claim.sub', 'a3100000-0000-4000-8000-000000000002', true);
select extensions.is(
  (select count(*)::integer from public.platform_audit_events),
  0,
  'coach cannot read platform audit events'
);

select extensions.throws_ok(
  $$insert into public.platform_audit_events (
    actor_profile_id, tenant_id, action, target_type, target_id, metadata
  ) values (
    'a3100000-0000-4000-8000-000000000001',
    'a3000000-0000-4000-8000-000000000001',
    'coach_status_updated',
    'coach_profile',
    'a3100000-0000-4000-8000-000000000002',
    '{}'::jsonb
  );$$,
  '42501', null,
  'browser role cannot directly insert audit events'
);

reset role;
select extensions.throws_ok(
  $$update public.platform_audit_events set metadata = '{}'::jsonb
    where target_id = 'a3200000-0000-4000-8000-000000000001';$$,
  '42501', 'platform_audit_events_append_only',
  'audit events cannot be updated'
);

select extensions.throws_ok(
  $$delete from public.platform_audit_events
    where target_id = 'a3200000-0000-4000-8000-000000000001';$$,
  '42501', 'platform_audit_events_append_only',
  'audit events cannot be deleted'
);

reset role;
select * from extensions.finish();
rollback;
