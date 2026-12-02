-- Enum values must commit before migration 070 can store them, so they live in their own migration.
alter type public.exercise_focus add value if not exists 'LOWER_BODY' after 'GLUTES';

alter type public.exercise_movement_pattern add value if not exists 'KNEE_EXTENSION' before 'OTHER';
alter type public.exercise_movement_pattern add value if not exists 'KNEE_FLEXION' before 'OTHER';
alter type public.exercise_movement_pattern add value if not exists 'ADDUCTION' before 'OTHER';
alter type public.exercise_movement_pattern add value if not exists 'PLANTAR_FLEXION' before 'OTHER';
alter type public.exercise_movement_pattern add value if not exists 'ELBOW_FLEXION' before 'OTHER';
alter type public.exercise_movement_pattern add value if not exists 'ELBOW_EXTENSION' before 'OTHER';
alter type public.exercise_movement_pattern add value if not exists 'SHOULDER_EXTENSION' before 'OTHER';
