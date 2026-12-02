import type { RoutineAssignment } from '@/domain/routineAssignment';
import type {
  ActualExercisePerformance,
  CycleSlotHistory,
  StudentRoutineExecutionSnapshot,
} from '@/domain/workoutExecution';
import {
  createEmptyExercisePerformance,
  getCompletedExerciseCount,
  getCompletedSetCount,
  resolveExecutionProgress,
} from '@/domain/workoutExecution';
import { requireRoutineClient } from '@/data/routineAssignmentData';
import {
  EXECUTION_EXERCISE_COLUMNS,
  EXECUTION_SET_COLUMNS,
  groupSetsByItemId,
  toLegacyExercisePerformance,
  type ExecutionExerciseRow,
  type ExecutionSetRow,
} from '@/data/workoutExecutionRows';

export const workoutExecutionReadService = {
  async getExecutionForStudent(
    studentId: string,
    tenantId: string,
    executionDate: string,
    assignments: RoutineAssignment[]
  ): Promise<StudentRoutineExecutionSnapshot | null> {
    const client = requireRoutineClient();
    const { data: execution, error: executionError } = await client
      .from('routine_executions')
      .select('id, assignment_id, cycle_day_id, execution_date, status, slot_attempt')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .eq('execution_date', executionDate)
      .maybeSingle();

    if (executionError) throw new Error('No se pudo cargar el progreso de hoy.');
    if (!execution) return null;

    const [setResult, performanceResult] = await Promise.all([
      client
        .from('routine_execution_sets')
        .select(EXECUTION_SET_COLUMNS)
        .eq('tenant_id', tenantId)
        .eq('execution_id', execution.id)
        .order('set_number'),
      client
        .from('routine_execution_exercises')
        .select(EXECUTION_EXERCISE_COLUMNS)
        .eq('tenant_id', tenantId)
        .eq('execution_id', execution.id),
    ]);
    if (setResult.error || performanceResult.error) throw new Error('No se pudieron cargar las series registradas.');

    const assignment = assignments.find(({ id }) => id === execution.assignment_id);
    const day = assignment?.days.find(({ id }) => id === execution.cycle_day_id);
    if (!assignment || !day) throw new Error('La ejecución apunta a un programa que ya no está disponible.');

    const setRows = (setResult.data ?? []) as unknown as ExecutionSetRow[];
    const setsByItemId = groupSetsByItemId(setRows);
    const legacyByItemId = new Map(
      ((performanceResult.data ?? []) as unknown as ExecutionExerciseRow[])
        .map((row) => [row.routine_item_id, toLegacyExercisePerformance(row)])
    );
    const performances: Record<string, ActualExercisePerformance> = {};
    for (const item of day.items) {
      const series = setsByItemId.get(item.id);
      const empty = createEmptyExercisePerformance(item.id, item.prescribedSets);
      performances[item.id] = {
        ...empty,
        sets: series?.length
          ? empty.sets.map((set) => series.find(({ setNumber }) => setNumber === set.setNumber) ?? set)
          : empty.sets,
        legacyRecord: legacyByItemId.get(item.id) ?? null,
      };
    }

    const prescribedExercises = day.items.length;
    const completedExercises = getCompletedExerciseCount(Object.values(performances));
    const prescribedSets = day.items.reduce((total, item) => total + item.prescribedSets, 0);
    const completedSets = getCompletedSetCount(Object.values(performances));
    const { progressUnit, progressPercent } = resolveExecutionProgress({
      hasSeriesRecords: setRows.length > 0,
      completedExercises,
      prescribedExercises,
      completedSets,
      prescribedSets,
    });

    return {
      id: execution.id,
      assignmentId: execution.assignment_id,
      cycleDayId: execution.cycle_day_id,
      executionDate: execution.execution_date,
      status: execution.status,
      slotAttempt: execution.slot_attempt,
      progressPercent,
      completedExercises,
      prescribedExercises,
      completedSets,
      prescribedSets,
      progressUnit,
      performances,
    };
  },

  async getExecutionDatesForStudent(
    studentId: string,
    tenantId: string,
    firstDate: string,
    lastDate: string
  ): Promise<string[]> {
    const { data, error } = await requireRoutineClient()
      .from('routine_executions')
      .select('execution_date')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .gte('execution_date', firstDate)
      .lte('execution_date', lastDate)
      .order('execution_date');

    if (error) throw new Error('No se pudo cargar el calendario de entrenamientos.');
    return [...new Set((data ?? []).map(({ execution_date }) => execution_date))];
  },

  async getCycleSlotHistory(
    studentId: string,
    tenantId: string,
    assignments: RoutineAssignment[]
  ): Promise<Record<string, CycleSlotHistory>> {
    const cycleAssignments = assignments.filter(({ programMode }) => programMode === 'CYCLE');
    if (cycleAssignments.length === 0) return {};

    const { data, error } = await requireRoutineClient()
      .from('routine_executions')
      .select('cycle_day_id, status, slot_attempt')
      .eq('tenant_id', tenantId)
      .eq('student_id', studentId)
      .in('assignment_id', cycleAssignments.map(({ id }) => id));

    if (error) throw new Error('No se pudo cargar el historial del ciclo.');
    const history: Record<string, CycleSlotHistory> = {};
    for (const row of data ?? []) {
      const current = history[row.cycle_day_id] ?? { attemptCount: 0, terminalAttemptCount: 0, completedRuns: 0 };
      current.attemptCount += 1;
      if (row.status !== 'IN_PROGRESS') current.terminalAttemptCount += 1;
      if (row.status === 'COMPLETED') current.completedRuns += 1;
      history[row.cycle_day_id] = current;
    }
    return history;
  },
};
