import type {
  CoachRoutineExecutionSummary,
  HistoryPage,
  StudentRoutineHistoryEntry,
} from '@/domain/workoutExecution';
import { resolveExecutionProgress } from '@/domain/workoutExecution';
import { requireRoutineClient } from '@/data/routineAssignmentData';

const HISTORY_PAGE_SIZE = 20;

async function listExecutionHistory(
  studentId: string,
  tenantId: string,
  offset: number,
  limit: number,
  errorMessage: string,
  coachId?: string
): Promise<HistoryPage<StudentRoutineHistoryEntry>> {
  const client = requireRoutineClient();
  const safeLimit = Math.max(1, Math.min(50, Math.trunc(limit)));
  const safeOffset = Math.max(0, Math.trunc(offset));
  // One extra row tells whether another page exists without a separate count query.
  const { data: fetchedRows, error: executionError } = await client
    .from('routine_executions')
    .select('id, assignment_id, cycle_day_id, execution_date, slot_attempt, status, started_at')
    .eq('tenant_id', tenantId)
    .eq('student_id', studentId)
    .order('execution_date', { ascending: false })
    .order('started_at', { ascending: false })
    .order('id', { ascending: false })
    .range(safeOffset, safeOffset + safeLimit);

  if (executionError) throw new Error(errorMessage);
  if (!fetchedRows?.length) return { entries: [], hasMore: false };
  const hasMore = fetchedRows.length > safeLimit;
  const executionRows = fetchedRows.slice(0, safeLimit);

  const assignmentIds = [...new Set(executionRows.map(({ assignment_id }) => assignment_id))];
  const cycleDayIds = [...new Set(executionRows.map(({ cycle_day_id }) => cycle_day_id))];
  const executionIds = executionRows.map(({ id }) => id);
  let assignmentQuery = client
    .from('routine_assignments')
    .select('id, title, program_mode')
    .eq('tenant_id', tenantId)
    .eq('student_id', studentId)
    .in('id', assignmentIds);
  if (coachId) {
    assignmentQuery = assignmentQuery.eq('coach_id', coachId).eq('status', 'PUBLISHED');
  }

  const [assignmentResult, dayResult, itemResult, performanceResult, setResult] = await Promise.all([
    assignmentQuery,
    client
      .from('routine_assignment_days')
      .select('id, title')
      .eq('tenant_id', tenantId)
      .in('id', cycleDayIds),
    client
      .from('routine_assignment_items')
      .select('id, cycle_day_id, prescribed_sets')
      .eq('tenant_id', tenantId)
      .in('cycle_day_id', cycleDayIds),
    client
      .from('routine_execution_exercises')
      .select('execution_id, routine_item_id, completed')
      .eq('tenant_id', tenantId)
      .in('execution_id', executionIds),
    client
      .from('routine_execution_sets')
      .select('execution_id, routine_item_id, completed')
      .eq('tenant_id', tenantId)
      .in('execution_id', executionIds),
  ]);

  if (assignmentResult.error || dayResult.error || itemResult.error || performanceResult.error || setResult.error) {
    throw new Error(errorMessage);
  }

  const assignmentsById = new Map((assignmentResult.data ?? []).map((assignment) => [assignment.id, assignment]));
  const daysById = new Map((dayResult.data ?? []).map((day) => [day.id, day]));
  const completedCountsByExercise = new Map<string, number>();
  const hasSeriesByExecution = new Set<string>();
  const prescribedSetsByDay = new Map<string, number>();
  const prescribedSetsByExercise = new Map<string, number>();
  for (const item of itemResult.data ?? []) {
    prescribedSetsByExercise.set(item.id, item.prescribed_sets);
    prescribedSetsByDay.set(
      item.cycle_day_id,
      (prescribedSetsByDay.get(item.cycle_day_id) ?? 0) + item.prescribed_sets
    );
  }
  for (const performance of performanceResult.data ?? []) {
    if (performance.completed) {
      const key = `${performance.execution_id}:${performance.routine_item_id}`;
      completedCountsByExercise.set(key, (completedCountsByExercise.get(key) ?? 0) + 1);
    }
  }
  const completedSetsByExecution = new Map<string, number>();
  const completedSetsByExecutionAndExercise = new Map<string, number>();
  for (const set of setResult.data ?? []) {
    hasSeriesByExecution.add(set.execution_id);
    const key = `${set.execution_id}:${set.routine_item_id}`;
    if (set.completed) {
      completedSetsByExecution.set(
        set.execution_id,
        (completedSetsByExecution.get(set.execution_id) ?? 0) + 1
      );
      completedSetsByExecutionAndExercise.set(key, (completedSetsByExecutionAndExercise.get(key) ?? 0) + 1);
    }
  }

  const entries = executionRows.map((execution) => {
    const assignment = assignmentsById.get(execution.assignment_id);
    const cycleDay = daysById.get(execution.cycle_day_id);
    if (!assignment || !cycleDay) throw new Error('Una sesión del historial ya no está disponible.');

    const itemsForDay = (itemResult.data ?? []).filter(({ cycle_day_id }) => cycle_day_id === execution.cycle_day_id);
    const prescribedExercises = itemsForDay.length;
    const hasSeriesRecords = hasSeriesByExecution.has(execution.id);
    const completedExercises = itemsForDay.filter(({ id }) => {
      const key = `${execution.id}:${id}`;
      const completedSeries = completedSetsByExecutionAndExercise.get(key);
      return hasSeriesRecords
        ? completedSeries === prescribedSetsByExercise.get(id)
        : completedCountsByExercise.has(key);
    }).length;
    const progress = resolveExecutionProgress({
      hasSeriesRecords,
      completedExercises,
      prescribedExercises,
      completedSets: completedSetsByExecution.get(execution.id) ?? 0,
      prescribedSets: prescribedSetsByDay.get(execution.cycle_day_id) ?? 0,
    });
    return {
      id: execution.id,
      title: assignment.title,
      programMode: assignment.program_mode,
      executionDate: execution.execution_date,
      cycleDayTitle: assignment.program_mode === 'CYCLE' ? cycleDay.title : null,
      slotAttempt: execution.slot_attempt,
      status: execution.status,
      completedExercises,
      prescribedExercises,
      ...progress,
    };
  });
  return { entries, hasMore };
}

export const workoutHistoryService = {
  listRecentHistory(studentId: string, tenantId: string, offset = 0, limit = HISTORY_PAGE_SIZE): Promise<HistoryPage<StudentRoutineHistoryEntry>> {
    return listExecutionHistory(
      studentId,
      tenantId,
      offset,
      limit,
      'No se pudo cargar tu historial de entrenamientos.'
    );
  },

  listCoachStudentExecutionHistory(
    studentId: string,
    tenantId: string,
    coachId: string,
    offset = 0,
    limit = HISTORY_PAGE_SIZE
  ): Promise<HistoryPage<CoachRoutineExecutionSummary>> {
    return listExecutionHistory(
      studentId,
      tenantId,
      offset,
      limit,
      'No se pudo cargar el historial de entrenamientos de esta alumna.',
      coachId
    );
  },
};
