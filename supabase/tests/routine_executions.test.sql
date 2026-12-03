begin;

create extension if not exists pgtap with schema extensions;
select extensions.plan(50);

insert into public.tenants (id, name, subdomain, status)
values ('e0000000-0000-4000-8000-000000000001', 'Execution Gym', 'execution-gym', 'ACTIVE');

insert into auth.users (id, email)
values
  ('e1000000-0000-4000-8000-000000000001', 'execution-coach@example.test'),
  ('e1000000-0000-4000-8000-000000000002', 'execution-student-a@example.test'),
  ('e1000000-0000-4000-8000-000000000003', 'execution-student-b@example.test'),
  ('e1000000-0000-4000-8000-000000000004', 'execution-student-c@example.test'),
  ('e1000000-0000-4000-8000-000000000005', 'execution-coach-b@example.test');

insert into public.profiles (id, tenant_id, role, status, full_name, coach_id)
values
  ('e1000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'coach_admin', 'ACTIVE', 'Execution Coach', null),
  ('e1000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000001', 'user_personalized', 'ACTIVE', 'Execution Student A', 'e1000000-0000-4000-8000-000000000001'),
  ('e1000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000001', 'user_personalized', 'ACTIVE', 'Execution Student B', 'e1000000-0000-4000-8000-000000000001'),
  ('e1000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000001', 'user_personalized', 'ACTIVE', 'Execution Student C', 'e1000000-0000-4000-8000-000000000001'),
  ('e1000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000001', 'coach_admin', 'ACTIVE', 'Execution Coach B', null);

select extensions.ok(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.routine_executions'::pg_catalog.regclass),
  'RLS is enabled on routine executions'
);
select extensions.ok(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.routine_execution_sets'::pg_catalog.regclass),
  'RLS is enabled on actual set records'
);
select extensions.ok(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'public.routine_execution_exercises'::pg_catalog.regclass),
  'RLS is enabled on per-exercise effort records'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000001', true);

select extensions.is(
  public.save_training_program_draft(
    null, 'e1000000-0000-4000-8000-000000000002', 'SINGLE_DAY', (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date,
    'Hoy', 0,
    '[{"position":1,"title":"Rutina de hoy","items":[{"sourceType":"catalog","sourceId":"b2000000-0000-4000-8000-000000000001","prescribedSets":2,"prescribedReps":"10","targetLoad":"40 kg","rest":"60 s"}]}]'::jsonb
  ) is not null,
  true,
  'coach can publish a single-day program for the current Bogota date'
);
select extensions.is(
  public.publish_training_program((select id from public.routine_assignments where title = 'Hoy')),
  (select id from public.routine_assignments where title = 'Hoy'),
  'coach publishes the single-day program'
);

select extensions.is(
  public.save_training_program_draft(
    null, 'e1000000-0000-4000-8000-000000000002', 'CYCLE', null, 'Ciclo A', 1,
    '[
      {"position":1,"title":"Día A","items":[{"sourceType":"catalog","sourceId":"b2000000-0000-4000-8000-000000000001","prescribedSets":2,"prescribedReps":"8","targetLoad":"40 kg","rest":"90 s","baseRepetitions":8,"repetitionsIncrement":1,"baseLoad":40,"loadIncrement":5,"loadUnit":"kg"}]},
      {"position":2,"title":"Día B","items":[{"sourceType":"catalog","sourceId":"b2000000-0000-4000-8000-000000000002","prescribedSets":1,"prescribedReps":"10","targetLoad":"30 lbs","rest":"60 s","baseRepetitions":10,"repetitionsIncrement":2,"baseLoad":30,"loadIncrement":10,"loadUnit":"lbs"}]}
    ]'::jsonb
  ) is not null,
  true,
  'coach can create a cycle program alongside single-day programming'
);
select extensions.is(
  public.publish_training_program((select id from public.routine_assignments where title = 'Ciclo A')),
  (select id from public.routine_assignments where title = 'Ciclo A'),
  'coach publishes the cycle program'
);

select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000002', true);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo A'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo A') and day.position = 1 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":8,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'P0001', 'single_day_program_takes_precedence',
  'published single-day routine takes precedence over cycle play on the same Bogota date'
);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    null,
    '[{"setNumber":1,"completed":false},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'P0001', 'first_completed_set_required',
  'opening an exercise without marking a set complete does not create an execution'
);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
  0,
  'no execution row exists before the first completed exercise is saved'
);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  '22023', 'completed_weighted_set_requires_load',
  'completed weighted set requires actual load and unit'
);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"actualLoad":40,"loadUnit":"kg","rir":2.5,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  '22023', 'invalid_actual_rir',
  'fractional RIR is rejected before integer conversion'
);
select extensions.is(
  (public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  ) ->> 'progressPercent')::numeric,
  50::numeric,
  'a partially completed day derives progress from its completed sets'
);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002' and execution_date = (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date),
  1,
  'first completed set consumes one daily execution start'
);
select extensions.is(
  (select status::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
  'IN_PROGRESS',
  'a day with pending sets stays in progress'
);
select extensions.is(
  (public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":true,"actualRepetitions":9,"actualLoad":40,"loadUnit":"kg","rir":1,"rpePercent":90}]'::jsonb
  ) ->> 'progressPercent')::numeric,
  100::numeric,
  'completing every prescribed set derives one hundred percent on the same execution'
);
select extensions.is(
  (select count(*)::integer from public.routine_execution_exercises where execution_id = (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002')),
  0,
  'per-set saves do not create per-exercise performance records'
);
select extensions.is(
  (select count(*)::integer from public.routine_execution_sets where execution_id = (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002')),
  2,
  'a saved day stores one actual record per prescribed set'
);
select extensions.is(
  (select status::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
  'COMPLETED',
  'all prescribed sets with effort values close the execution as completed'
);
select extensions.is(
  (public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":true,"actualRepetitions":9,"actualLoad":40,"loadUnit":"kg","rir":1,"rpePercent":90}]'::jsonb
  ) ->> 'progressPercent')::numeric,
  100::numeric,
  'per-set RPC can correct a completed session and computes set progress'
);
select extensions.is(
  (select count(*)::integer from public.routine_execution_sets where execution_id = (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002') and completed),
  2,
  'per-set correction persists each prescribed set'
);
select extensions.is(
  (select status::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
  'COMPLETED',
  'per-set correction preserves terminal execution status'
);
reset role;
set local role service_role;
update public.routine_executions
set status = 'CLOSED_INCOMPLETE', closed_at = pg_catalog.now()
where student_id = 'e1000000-0000-4000-8000-000000000002';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000002', true);
select extensions.is(
  (public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
    '[{"setNumber":1,"completed":true,"actualRepetitions":11,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":true,"actualRepetitions":9,"actualLoad":40,"loadUnit":"kg","rir":1,"rpePercent":90}]'::jsonb
  ) ->> 'status'),
  'CLOSED_INCOMPLETE',
  'correcting a closed-incomplete execution preserves its final status'
);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Hoy'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Hoy') limit 1),
    (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000002'),
    '[{"setNumber":1,"completed":false,"actualRepetitions":11,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":true,"actualRepetitions":9,"actualLoad":40,"loadUnit":"kg","rir":1,"rpePercent":90}]'::jsonb
  )$$,
  'P0001', 'completed_set_cannot_uncheck',
  'a completed set cannot be unchecked after the session is closed'
);

select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000001', true);
select extensions.is(
  public.save_training_program_draft(
    null, 'e1000000-0000-4000-8000-000000000003', 'CYCLE', null, 'Ciclo B', 1,
    '[
      {"position":1,"title":"Día A","items":[{"sourceType":"catalog","sourceId":"b2000000-0000-4000-8000-000000000001","prescribedSets":2,"prescribedReps":"8","targetLoad":"40 kg","rest":"90 s","baseRepetitions":8,"repetitionsIncrement":1,"baseLoad":40,"loadIncrement":5,"loadUnit":"kg"}]},
      {"position":2,"title":"Día B","items":[{"sourceType":"catalog","sourceId":"b2000000-0000-4000-8000-000000000002","prescribedSets":2,"prescribedReps":"10","targetLoad":"30 lbs","rest":"60 s","baseRepetitions":10,"repetitionsIncrement":2,"baseLoad":30,"loadIncrement":10,"loadUnit":"lbs"}]}
    ]'::jsonb
  ) is not null,
  true,
  'coach creates a cycle for another student'
);
select extensions.is(
  public.publish_training_program((select id from public.routine_assignments where title = 'Ciclo B')),
  (select id from public.routine_assignments where title = 'Ciclo B'),
  'coach publishes the second cycle'
);

select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000003', true);
select extensions.lives_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 1 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":8,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'student starts the first slot of the cycle'
);
select extensions.is(
  (select max(slot_attempt)::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003' and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 1)),
  '1',
  'first cycle execution uses slot attempt one'
);

reset role;
set local role service_role;
update public.routine_executions
set execution_date = (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date - 1
where student_id = 'e1000000-0000-4000-8000-000000000003';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000003', true);
select extensions.is(public.close_expired_routine_executions(), 1, 'next-day access closes prior incomplete execution');
select extensions.is(
  (select status::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003'),
  'CLOSED_INCOMPLETE',
  'closed incomplete execution remains in history'
);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 1 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":8,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'P0001', 'cycle_iteration_not_ready',
  'incomplete slot cannot repeat until every slot has a terminal result in the current iteration'
);
select extensions.lives_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 2,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 2 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"actualLoad":30,"loadUnit":"lbs","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'student starts another slot in the current global iteration'
);
select extensions.is(
  (select max(slot_attempt)::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003' and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 2)),
  '1',
  'another slot remains available in the current global iteration'
);
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 1 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":8,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'P0001', 'daily_execution_limit',
  'student cannot start a second routine on the same Bogota date'
);

reset role;
set local role service_role;
update public.routine_executions
set execution_date = (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date - 3
where student_id = 'e1000000-0000-4000-8000-000000000003'
  and slot_attempt = 1
  and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 1);
update public.routine_executions
set execution_date = (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date - 2
where student_id = 'e1000000-0000-4000-8000-000000000003'
  and slot_attempt = 1
  and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 2);
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000003', true);
select extensions.is(public.close_expired_routine_executions(), 1, 'second slot incomplete execution closes after its Bogota date');
select extensions.lives_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 1 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":8,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'student starts the next global iteration'
);
select extensions.is(
  (select max(slot_attempt)::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003' and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 1)),
  '2',
  'next global iteration becomes available after every slot has a terminal result'
);
reset role;
set local role service_role;
update public.routine_executions
set execution_date = (pg_catalog.timezone('America/Bogota', pg_catalog.now()))::date - 1
where student_id = 'e1000000-0000-4000-8000-000000000003'
  and slot_attempt = 2
  and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 1);
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000003', true);
select extensions.is(public.close_expired_routine_executions(), 1, 'incomplete second-round attempt closes after its day');
select extensions.throws_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 1,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 1 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":8,"actualLoad":40,"loadUnit":"kg","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'P0001', 'cycle_slot_attempts_exhausted',
  'slot cannot be attempted more than the authored cycle plus additional repeats'
);
select extensions.lives_ok(
  $$select public.save_routine_exercise_performance_v2(
    (select id from public.routine_assignments where title = 'Ciclo B'), 2,
    (select item.id from public.routine_assignment_items as item join public.routine_assignment_days as day on day.id = item.cycle_day_id where day.assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and day.position = 2 limit 1),
    null,
    '[{"setNumber":1,"completed":true,"actualRepetitions":10,"actualLoad":30,"loadUnit":"lbs","rir":2,"rpePercent":80},{"setNumber":2,"completed":false}]'::jsonb
  )$$,
  'student continues with a slot that still has attempts'
);
select extensions.is(
  (select max(slot_attempt)::text from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003' and cycle_day_id = (select id from public.routine_assignment_days where assignment_id = (select id from public.routine_assignments where title = 'Ciclo B') and position = 2)),
  '2',
  'a non-exhausted slot remains available after another slot exhausts its attempts'
);
select extensions.is(
  (select count(*)::integer from public.routine_executions),
  4,
  'student can read only their own execution history'
);

select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000004', true);
select extensions.is(
  (select count(*)::integer from public.routine_executions),
  0,
  'another student cannot read execution history'
);
select extensions.is(
  (select count(*)::integer from public.routine_execution_sets),
  0,
  'another student cannot read actual set records'
);

select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000001', true);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003'),
  4,
  'assigned coach can read executions from the assignment they authored'
);
select extensions.is(
  (select count(*)::integer from public.routine_execution_sets where execution_id in (select id from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003')),
  8,
  'assigned coach can read set performance for their authored assignment'
);

reset role;
set local role service_role;
update public.profiles
set coach_id = 'e1000000-0000-4000-8000-000000000005'
where id = 'e1000000-0000-4000-8000-000000000003';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000001', true);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003'),
  0,
  'previous coach loses access when they no longer own the student relationship'
);
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000005', true);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003'),
  0,
  'new coach cannot read an assignment authored by another coach'
);

reset role;
set local role service_role;
update public.routine_assignments
set coach_id = 'e1000000-0000-4000-8000-000000000005'
where title = 'Ciclo B';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000005', true);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003'),
  4,
  'new coach can read historical executions after student and assignment ownership match'
);
select set_config('request.jwt.claim.sub', 'e1000000-0000-4000-8000-000000000001', true);
select extensions.is(
  (select count(*)::integer from public.routine_executions where student_id = 'e1000000-0000-4000-8000-000000000003'),
  0,
  'former assignment coach cannot read after both ownership links change'
);

select * from extensions.finish();
rollback;
