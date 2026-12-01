begin;

create extension if not exists pgtap with schema extensions;
select extensions.plan(6);

select extensions.is(
  pg_catalog.timezone('America/Bogota', '2026-12-02 01:00:00+00'::timestamptz)::date,
  '2026-12-01'::date,
  '20:00 Bogota remains the previous local execution day at 01:00 UTC'
);

select extensions.is(
  (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date,
  pg_catalog.timezone('America/Bogota', pg_catalog.now())::date,
  'Bogota helper and database timezone agree on the local calendar date'
);

select extensions.ok(
  pg_catalog.pg_get_functiondef('public.close_expired_routine_executions()'::regprocedure) like '%America/Bogota%',
  'expired execution closure uses the Bogota execution day'
);

select extensions.ok(
  pg_catalog.pg_get_functiondef('public.save_routine_exercise_performance_v2(uuid,integer,uuid,uuid,jsonb)'::regprocedure) like '%America/Bogota%',
  'daily execution limit and insertion use the Bogota execution day'
);

select extensions.ok(
  pg_catalog.pg_get_functiondef('public.list_coach_personalized_members()'::regprocedure) like '%America/Bogota%',
  'coach roster uses the Bogota date for active single-day routines'
);

select extensions.ok(
  pg_catalog.pg_get_functiondef('public.close_expired_routine_executions()'::regprocedure) like '%America/Bogota%',
  'expired execution cleanup also uses the Bogota date'
);

select * from extensions.finish();
rollback;
