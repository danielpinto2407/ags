begin;

-- The unified program model replaced these date-bound RPCs; the app only calls
-- save_training_program_draft, publish_training_program and
-- save_routine_exercise_performance_v2. The legacy execution RPC still computed
-- "today" in UTC, so an authenticated student could call it directly and bypass
-- the America/Bogota daily execution limit that the v2 RPC enforces.
drop function if exists public.save_routine_exercise_performance(
  uuid, integer, uuid, boolean, integer, integer, text, numeric, numeric
);
drop function if exists public.save_routine_assignment_draft(uuid, uuid, date, text, jsonb);
drop function if exists public.publish_routine_assignment(uuid);

commit;
