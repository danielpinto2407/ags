import { describe, expect, it } from 'vitest';
import type { ExerciseDefinition } from '@/domain/exerciseDefinition';
import {
  DEFAULT_EXERCISE_DRAFT,
  buildDraftItem,
  isExerciseDraftAddable,
  toTrainingProgramInput,
  validateProgramDraft,
  type DraftDay,
  type DraftItem,
  type SelectedExercise,
} from '@/domain/routineProgramDraft';

const exercise = {
  id: 'ex-1',
  name: 'Sentadilla',
  focus: 'Piernas',
  primaryMuscles: ['Cuádriceps'],
  secondaryMuscles: [],
  equipment: ['Barra'],
  movementPattern: 'Sentadilla',
  difficulty: 'Intermedio',
  instructions: '',
  tips: '',
  videoUrl: null,
} as unknown as ExerciseDefinition;

const selected: SelectedExercise = { source: 'catalog', exercise };

function item(overrides: Partial<DraftItem> = {}): DraftItem {
  return { ...buildDraftItem(selected, DEFAULT_EXERCISE_DRAFT, 'SINGLE_DAY'), ...overrides };
}

const baseValidation = {
  programMode: 'SINGLE_DAY' as const,
  selectedDate: '2026-12-01',
  title: 'Rutina',
  additionalCycleRepeatsDraft: '0',
  cycleDayCountDraft: '1',
  prescribedSetsDraft: '3',
  items: [item()],
  days: [{ position: 1, title: 'Rutina', items: [item()] }] as DraftDay[],
};

describe('routine program draft', () => {
  it('requires an exercise and valid fields before adding', () => {
    expect(isExerciseDraftAddable(DEFAULT_EXERCISE_DRAFT, 'SINGLE_DAY', false)).toBe(false);
    expect(isExerciseDraftAddable(DEFAULT_EXERCISE_DRAFT, 'SINGLE_DAY', true)).toBe(true);
    expect(isExerciseDraftAddable({ ...DEFAULT_EXERCISE_DRAFT, prescribedSets: '51' }, 'SINGLE_DAY', true)).toBe(false);
    expect(isExerciseDraftAddable({ ...DEFAULT_EXERCISE_DRAFT, prescribedReps: ' ' }, 'SINGLE_DAY', true)).toBe(false);
    expect(isExerciseDraftAddable({ ...DEFAULT_EXERCISE_DRAFT, baseRepetitions: '0' }, 'CYCLE', true)).toBe(false);
    expect(isExerciseDraftAddable({ ...DEFAULT_EXERCISE_DRAFT, baseLoad: '-1' }, 'CYCLE', true)).toBe(false);
    expect(isExerciseDraftAddable({ ...DEFAULT_EXERCISE_DRAFT, baseLoad: '20' }, 'CYCLE', true)).toBe(true);
  });

  it('builds single-day and cycle items from the same draft', () => {
    expect(buildDraftItem(selected, { ...DEFAULT_EXERCISE_DRAFT, targetLoad: ' 20 kg ' }, 'SINGLE_DAY')).toMatchObject({
      prescribedReps: '10-12', targetLoad: '20 kg', baseRepetitions: null, repetitionsIncrement: 0, loadUnit: null,
    });
    expect(buildDraftItem(selected, { ...DEFAULT_EXERCISE_DRAFT, baseLoad: '30', loadIncrement: '5', loadUnit: 'lbs' }, 'CYCLE')).toMatchObject({
      prescribedReps: '10', targetLoad: '30 lbs', baseRepetitions: 10, baseLoad: 30, loadIncrement: 5, loadUnit: 'lbs',
    });
  });

  it('validates the program before saving', () => {
    expect(validateProgramDraft(baseValidation)).toBeNull();
    expect(validateProgramDraft({ ...baseValidation, prescribedSetsDraft: '0' })).toContain('entre 1 y 50');
    expect(validateProgramDraft({ ...baseValidation, title: ' ' })).toContain('obligatorios');
    expect(validateProgramDraft({ ...baseValidation, programMode: 'CYCLE', cycleDayCountDraft: '21' })).toContain('entre 1 y 20');
    expect(validateProgramDraft({ ...baseValidation, items: [item({ rest: '' })] })).toContain('descanso');
    expect(validateProgramDraft({ ...baseValidation, programMode: 'CYCLE' })).toContain('progresiones');
  });

  it('serializes only the active day for single-day programs', () => {
    const days: DraftDay[] = [
      { position: 1, title: 'A', items: [item()] },
      { position: 2, title: 'B', items: [] },
    ];
    const single = toTrainingProgramInput({
      assignmentId: null, studentId: 's1', programMode: 'SINGLE_DAY', selectedDate: '2026-12-01',
      title: 'T', additionalCycleRepeatsDraft: '3', days, activeDay: days[0],
    });
    expect(single).toMatchObject({ scheduledFor: '2026-12-01', additionalCycleRepeats: 0 });
    expect(single.days).toHaveLength(1);
    expect(single.days[0].items[0]).toMatchObject({ baseRepetitions: null, loadUnit: null });

    const cycle = toTrainingProgramInput({
      assignmentId: 'a1', studentId: 's1', programMode: 'CYCLE', selectedDate: '2026-12-01',
      title: 'T', additionalCycleRepeatsDraft: '3', days, activeDay: days[0],
    });
    expect(cycle).toMatchObject({ scheduledFor: null, additionalCycleRepeats: 3 });
    expect(cycle.days).toHaveLength(2);
  });
});
