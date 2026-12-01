begin;

grant execute on function public.save_routine_exercise_performance(
  uuid,
  integer,
  uuid,
  boolean,
  integer,
  integer,
  text,
  numeric,
  numeric
) to authenticated;

commit;
