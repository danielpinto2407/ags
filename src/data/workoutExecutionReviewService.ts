import type { CoachRoutineExecutionReview } from '@/domain/workoutExecution';
import { resolveExecutionProgress } from '@/domain/workoutExecution';
import { calculateCycleExerciseTarget, getCompletedCycleSlotRuns } from '@/domain/trainingCycle';
import {
  ASSIGNMENT_COLUMNS,
  requireRoutineClient,
} from '@/data/routineAssignmentData';
import { hydrateAssignments } from '@/data/routineAssignmentReadService';
import { mapWorkoutComments } from '@/data/workoutCommentService';
import {
  EXECUTION_EXERCISE_COLUMNS,
  EXECUTION_SET_COLUMNS,
  groupSetsByItemId,
  toLegacyExercisePerformance,
  type ExecutionExerciseRow,
  type ExecutionSetRow,
} from '@/data/workoutExecutionRows';

export const workoutExecutionReviewService = {
  async getCoachStudentExecutionReview(
    studentId: string,
    tenantId: string,
    coachId: string,
    executionId: string
  ): Promise<CoachRoutineExecutionReview | null> {
    const client = requireRoutineClient();
    const { data: execution, error: executionError } = await client
      .from('routine_executions')
      .select('id, assignment_id, cycle_day_id, execution_date, slot_attempt, status')
      .eq('id', executionId)
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .maybeSingle();

    if (executionError) throw new Error('No se pudo cargar este entrenamiento.');
    if (!execution) return null;

    const { data: assignmentRow, error: assignmentError } = await client
      .from('routine_assignments')
      .select(ASSIGNMENT_COLUMNS)
      .eq('id', execution.assignment_id)
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .eq('coach_id', coachId)
      .eq('status', 'PUBLISHED')
      .maybeSingle();

    if (assignmentError) throw new Error('No se pudo cargar la rutina de este entrenamiento.');
    if (!assignmentRow) return null;

    const [assignment] = await hydrateAssignments([assignmentRow]);
    const day = assignment?.days.find(({ id }) => id === execution.cycle_day_id);
    if (!assignment || !day) throw new Error('El entrenamiento ya no tiene una rutina disponible.');

    const [setResult, performanceResult, earlierAttemptsResult, commentResult] = await Promise.all([
      client
        .from('routine_execution_sets')
        .select(EXECUTION_SET_COLUMNS)
        .eq('tenant_id', tenantId)
        .eq('execution_id', execution.id)
        .order('routine_item_id')
        .order('set_number'),
      client
        .from('routine_execution_exercises')
        .select(EXECUTION_EXERCISE_COLUMNS)
        .eq('tenant_id', tenantId)
        .eq('execution_id', execution.id),
      assignment.programMode === 'CYCLE' && execution.slot_attempt !== null
        ? client
          .from('routine_executions')
          .select('slot_attempt, status')
          .eq('tenant_id', tenantId)
          .eq('assignment_id', assignment.id)
          .eq('cycle_day_id', execution.cycle_day_id)
          .lt('slot_attempt', execution.slot_attempt)
        : Promise.resolve({ data: [], error: null }),
      client
        .from('routine_execution_comments')
        .select('id, execution_id, author_id, author_name, body, created_at')
        .eq('tenant_id', tenantId)
        .eq('execution_id', execution.id)
        .order('created_at', { ascending: true }),
    ]);

    if (setResult.error || performanceResult.error || earlierAttemptsResult.error || commentResult.error) {
      throw new Error('No se pudieron cargar los ejercicios o comentarios registrados.');
    }

    const setRows = (setResult.data ?? []) as unknown as ExecutionSetRow[];
    const setsByItemId = groupSetsByItemId(setRows);
    const legacyByItemId = new Map(
      ((performanceResult.data ?? []) as unknown as ExecutionExerciseRow[])
        .map((row) => [row.routine_item_id, row])
    );
    const completedRuns = getCompletedCycleSlotRuns(
      (earlierAttemptsResult.data ?? [])
        .filter(({ status }) => status === 'COMPLETED' || status === 'CLOSED_INCOMPLETE')
        .map(({ status }) => status as 'COMPLETED' | 'CLOSED_INCOMPLETE')
    );
    const exercises = day.items.map((item) => {
      const legacy = legacyByItemId.get(item.id);
      const progressionTarget = assignment.programMode === 'CYCLE' && item.baseRepetitions !== null
        ? calculateCycleExerciseTarget({
          exerciseItemId: item.id,
          baseRepetitions: item.baseRepetitions,
          repetitionsIncrement: item.repetitionsIncrement,
          baseLoad: item.baseLoad,
          loadIncrement: item.loadIncrement,
          loadUnit: item.loadUnit,
        }, completedRuns)
        : null;

      return {
        id: item.id,
        position: item.position,
        name: item.exercise.name,
        prescribedSets: item.prescribedSets,
        prescribedRepetitions: progressionTarget
          ? String(progressionTarget.repetitions)
          : item.prescribedReps,
        prescribedLoad: progressionTarget
          ? progressionTarget.load === null ? null : `${progressionTarget.load} ${progressionTarget.loadUnit}`
          : item.targetLoad.trim() || null,
        sets: setsByItemId.get(item.id) ?? [],
        legacyRecord: legacy ? toLegacyExercisePerformance(legacy) : null,
      };
    });

    const completedExercises = exercises.filter(({ sets, legacyRecord, prescribedSets }) => (
      sets.length
        ? sets.filter(({ completed }) => completed).length === prescribedSets
        : Boolean(legacyRecord?.completed)
    )).length;
    const progress = resolveExecutionProgress({
      hasSeriesRecords: setRows.length > 0,
      completedExercises,
      prescribedExercises: exercises.length,
      completedSets: exercises.reduce((total, exercise) => (
        total + exercise.sets.filter(({ completed }) => completed).length
      ), 0),
      prescribedSets: exercises.reduce((total, exercise) => total + exercise.prescribedSets, 0),
    });
    return {
      id: execution.id,
      title: assignment.title,
      programMode: assignment.programMode,
      executionDate: execution.execution_date,
      cycleDayTitle: assignment.programMode === 'CYCLE' ? day.title : null,
      slotAttempt: execution.slot_attempt,
      status: execution.status,
      completedExercises,
      prescribedExercises: exercises.length,
      ...progress,
      exercises,
      comments: await mapWorkoutComments(commentResult.data ?? []),
    };
  },
};
