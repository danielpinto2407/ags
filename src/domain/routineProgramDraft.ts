import type { ExerciseDefinition } from '@/domain/exerciseDefinition';
import type {
  RoutineAssignment,
  RoutineAssignmentDayInput,
  RoutineAssignmentItemInput,
  RoutineExerciseSnapshot,
  RoutineProgramMode,
  SaveTrainingProgramDraftInput,
} from '@/domain/routineAssignment';

export interface DraftItem extends Omit<RoutineAssignmentItemInput, 'repetitionsIncrement' | 'loadIncrement'> {
  exercise: RoutineExerciseSnapshot;
  repetitionsIncrement: number | null;
  loadIncrement: number | null;
}

export interface DraftDay extends Omit<RoutineAssignmentDayInput, 'items'> {
  items: DraftItem[];
}

export interface ExerciseDraftFields {
  prescribedSets: string;
  prescribedReps: string;
  baseRepetitions: string;
  targetLoad: string;
  baseLoad: string;
  repetitionsIncrement: string;
  loadIncrement: string;
  loadUnit: 'lbs' | 'kg';
  coachInstructions: string;
  rest: string;
}

export const DEFAULT_EXERCISE_DRAFT: ExerciseDraftFields = {
  prescribedSets: '3',
  prescribedReps: '10-12',
  baseRepetitions: '10',
  targetLoad: '',
  baseLoad: '',
  repetitionsIncrement: '0',
  loadIncrement: '0',
  loadUnit: 'kg',
  coachInstructions: '',
  rest: '60 s',
};

export const DEFAULT_PROGRAM_TITLE = 'Rutina personalizada';
export const MAX_CYCLE_ROUTINES = 20;

export interface SelectedExercise {
  source: 'catalog' | 'tenant';
  exercise: ExerciseDefinition;
}

const isNonNegativeInteger = (value: number) => Number.isSafeInteger(value) && value >= 0;

export function snapshotExercise(exercise: ExerciseDefinition): RoutineExerciseSnapshot {
  return {
    id: exercise.id,
    name: exercise.name,
    focus: exercise.focus,
    primaryMuscles: [...exercise.primaryMuscles],
    secondaryMuscles: [...exercise.secondaryMuscles],
    equipment: [...exercise.equipment],
    movementPattern: exercise.movementPattern,
    difficulty: exercise.difficulty,
    instructions: exercise.instructions,
    tips: exercise.tips,
    videoUrl: exercise.videoUrl,
  };
}

export function fromAssignmentDays(assignment: RoutineAssignment | undefined): DraftDay[] {
  return (assignment?.days ?? [{ id: 'new-day', position: 1, title: 'Rutina', items: [] }]).map((day) => ({
    position: day.position,
    title: day.title,
    items: day.items.map((item) => ({
      source: item.source,
      sourceId: item.sourceId,
      exercise: item.exercise,
      prescribedSets: item.prescribedSets,
      prescribedReps: item.prescribedReps,
      targetLoad: item.targetLoad,
      coachInstructions: item.coachInstructions,
      rest: item.rest,
      baseRepetitions: item.baseRepetitions,
      repetitionsIncrement: item.repetitionsIncrement,
      baseLoad: item.baseLoad,
      loadIncrement: item.loadIncrement,
      loadUnit: item.loadUnit,
    })),
  }));
}

export function isExerciseDraftAddable(
  draft: ExerciseDraftFields,
  programMode: RoutineProgramMode,
  hasSelectedExercise: boolean
): boolean {
  const sets = Number(draft.prescribedSets);
  if (!hasSelectedExercise || !Number.isSafeInteger(sets) || sets < 1 || sets > 50 || !draft.rest.trim()) return false;
  if (programMode === 'SINGLE_DAY') return Boolean(draft.prescribedReps.trim());

  const baseRepetitions = Number(draft.baseRepetitions);
  return Number.isSafeInteger(baseRepetitions) && baseRepetitions >= 1
    && (draft.baseLoad === '' || isNonNegativeInteger(Number(draft.baseLoad)))
    && (draft.repetitionsIncrement === '' || isNonNegativeInteger(Number(draft.repetitionsIncrement)))
    && (draft.loadIncrement === '' || isNonNegativeInteger(Number(draft.loadIncrement)));
}

export function buildDraftItem(
  selected: SelectedExercise,
  draft: ExerciseDraftFields,
  programMode: RoutineProgramMode
): DraftItem {
  const isCycle = programMode === 'CYCLE';
  const cycleBaseRepetitions = isCycle ? Number(draft.baseRepetitions) : null;
  const cycleBaseLoad = isCycle && draft.baseLoad !== '' ? Number(draft.baseLoad) : null;
  const repetitionsIncrement = draft.repetitionsIncrement === '' ? 0 : Number(draft.repetitionsIncrement);
  const loadIncrement = draft.loadIncrement === '' ? 0 : Number(draft.loadIncrement);
  return {
    source: selected.source,
    sourceId: selected.exercise.id,
    exercise: snapshotExercise(selected.exercise),
    prescribedSets: Number(draft.prescribedSets),
    prescribedReps: isCycle ? String(cycleBaseRepetitions) : draft.prescribedReps.trim(),
    targetLoad: isCycle
      ? (cycleBaseLoad === null ? '' : `${cycleBaseLoad} ${draft.loadUnit}`)
      : draft.targetLoad.trim(),
    coachInstructions: draft.coachInstructions.trim() || null,
    rest: draft.rest.trim(),
    baseRepetitions: cycleBaseRepetitions,
    repetitionsIncrement: isCycle ? repetitionsIncrement : 0,
    baseLoad: cycleBaseLoad,
    loadIncrement: isCycle ? loadIncrement : 0,
    loadUnit: isCycle && draft.baseLoad !== '' ? draft.loadUnit : null,
  };
}

export function validateProgramDraft(input: {
  programMode: RoutineProgramMode;
  selectedDate: string;
  title: string;
  additionalCycleRepeatsDraft: string;
  cycleDayCountDraft: string;
  prescribedSetsDraft: string;
  items: DraftItem[];
  days: DraftDay[];
}): string | null {
  const { programMode, items, days } = input;
  const additionalCycleRepeats = Number(input.additionalCycleRepeatsDraft);
  const cycleDayCount = Number(input.cycleDayCountDraft);
  const prescribedSets = Number(input.prescribedSetsDraft);
  if (!Number.isSafeInteger(prescribedSets) || prescribedSets < 1 || prescribedSets > 50) {
    return 'Las series deben ser un número entero entre 1 y 50.';
  }
  if (programMode === 'CYCLE' && (
    !Number.isSafeInteger(cycleDayCount) || cycleDayCount < 1 || cycleDayCount > MAX_CYCLE_ROUTINES
    || !Number.isSafeInteger(additionalCycleRepeats) || additionalCycleRepeats < 0 || additionalCycleRepeats > MAX_CYCLE_ROUTINES
  )) {
    return 'Las rutinas del ciclo deben estar entre 1 y 20, y los ciclos adicionales entre 0 y 20.';
  }
  if ((programMode === 'SINGLE_DAY' && !input.selectedDate) || !input.title.trim()) {
    return 'La fecha de programación y el nombre son obligatorios.';
  }
  if (items.some((item) => !item.prescribedReps.trim() || item.prescribedSets < 1 || !item.rest.trim())) {
    return 'Cada ejercicio debe tener series, repeticiones y descanso válidos.';
  }
  if (programMode === 'CYCLE' && days.some((day) => day.items.some((item) => (
    !Number.isSafeInteger(item.baseRepetitions) || (item.baseRepetitions ?? 0) < 1
    || (item.baseLoad != null && !isNonNegativeInteger(item.baseLoad))
    || (item.repetitionsIncrement !== null && !isNonNegativeInteger(item.repetitionsIncrement))
    || (item.loadIncrement !== null && !isNonNegativeInteger(item.loadIncrement))
  )))) {
    return 'Cada ejercicio del ciclo necesita progresiones con valores enteros válidos.';
  }
  return null;
}

export function toTrainingProgramInput(input: {
  assignmentId: string | null;
  studentId: string;
  programMode: RoutineProgramMode;
  selectedDate: string;
  title: string;
  additionalCycleRepeatsDraft: string;
  days: DraftDay[];
  activeDay: DraftDay;
}): SaveTrainingProgramDraftInput {
  const { programMode } = input;
  const isCycle = programMode === 'CYCLE';
  return {
    assignmentId: input.assignmentId,
    studentId: input.studentId,
    programMode,
    scheduledFor: programMode === 'SINGLE_DAY' ? input.selectedDate : null,
    title: input.title,
    additionalCycleRepeats: isCycle ? Number(input.additionalCycleRepeatsDraft) : 0,
    days: (programMode === 'SINGLE_DAY' ? [input.activeDay] : input.days).map((day, index) => ({
      position: index + 1,
      title: day.title,
      items: day.items.map((item) => ({
        source: item.source,
        sourceId: item.sourceId,
        prescribedSets: item.prescribedSets,
        prescribedReps: item.prescribedReps,
        targetLoad: item.targetLoad,
        coachInstructions: item.coachInstructions,
        rest: item.rest,
        baseRepetitions: isCycle ? item.baseRepetitions : null,
        repetitionsIncrement: isCycle ? (item.repetitionsIncrement ?? 0) : 0,
        baseLoad: isCycle ? item.baseLoad : null,
        loadIncrement: isCycle ? (item.loadIncrement ?? 0) : 0,
        loadUnit: isCycle ? item.loadUnit : null,
      })),
    })),
  };
}
