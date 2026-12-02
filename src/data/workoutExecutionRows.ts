import type {
  ActualSetPerformance,
  LegacyExercisePerformance,
} from '@/domain/workoutExecution';
import type { TrainingLoadUnit } from '@/domain/trainingCycle';

export const EXECUTION_SET_COLUMNS = 'routine_item_id, set_number, completed, actual_repetitions, actual_load, load_unit, rir, rpe_percent';
export const EXECUTION_EXERCISE_COLUMNS = 'routine_item_id, completed, actual_repetitions, actual_load, load_unit, rir, rpe_percent';

export interface ExecutionSetRow {
  routine_item_id: string;
  set_number: number;
  completed: boolean;
  actual_repetitions: number | null;
  actual_load: number | null;
  load_unit: TrainingLoadUnit | null;
  rir: number | null;
  rpe_percent: number | null;
}

export interface ExecutionExerciseRow {
  routine_item_id: string;
  completed: boolean;
  actual_repetitions: number | null;
  actual_load: number | null;
  load_unit: TrainingLoadUnit | null;
  rir: number | null;
  rpe_percent: number | null;
}

export function toLegacyExercisePerformance(row: ExecutionExerciseRow): LegacyExercisePerformance {
  return {
    completed: row.completed,
    actualRepetitions: row.actual_repetitions,
    actualLoad: row.actual_load,
    loadUnit: row.load_unit,
    rir: row.rir,
    rpePercent: row.rpe_percent,
  };
}

export function groupSetsByItemId(rows: readonly ExecutionSetRow[]): Map<string, ActualSetPerformance[]> {
  const setsByItemId = new Map<string, ActualSetPerformance[]>();
  for (const row of rows) {
    const sets = setsByItemId.get(row.routine_item_id) ?? [];
    sets.push({
      setNumber: row.set_number,
      completed: row.completed,
      actualRepetitions: row.actual_repetitions,
      actualLoad: row.actual_load,
      loadUnit: row.load_unit,
      rir: row.rir,
      rpePercent: row.rpe_percent,
    });
    setsByItemId.set(row.routine_item_id, sets);
  }
  return setsByItemId;
}
