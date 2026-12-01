begin;

revoke execute on function public.save_routine_exercise_performance(
  uuid,
  integer,
  uuid,
  boolean,
  integer,
  integer,
  text,
  numeric,
  numeric
) from authenticated;

commit;
