import { useState } from 'react';
import type { RoutineProgramMode } from '@/domain/routineAssignment';
import {
  DEFAULT_EXERCISE_DRAFT,
  buildDraftItem,
  isExerciseDraftAddable,
  type DraftItem,
  type ExerciseDraftFields,
  type SelectedExercise,
} from '@/domain/routineProgramDraft';

export function useRoutineExerciseComposer(
  programMode: RoutineProgramMode,
  availableExercises: SelectedExercise[]
) {
  const [selectedExerciseKey, setSelectedExerciseKey] = useState('');
  const [draft, setDraft] = useState<ExerciseDraftFields>(DEFAULT_EXERCISE_DRAFT);

  const selectedExercise = availableExercises.find(
    ({ source, exercise }) => `${source}:${exercise.id}` === selectedExerciseKey
  );
  const canAdd = isExerciseDraftAddable(draft, programMode, Boolean(selectedExercise));

  const setField = <Key extends keyof ExerciseDraftFields>(key: Key, value: ExerciseDraftFields[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const buildItem = (): DraftItem | null => (
    selectedExercise ? buildDraftItem(selectedExercise, draft, programMode) : null
  );

  const resetAfterAdd = () => {
    setSelectedExerciseKey('');
    setDraft((current) => ({
      ...current,
      repetitionsIncrement: '0',
      loadIncrement: '0',
      baseLoad: '',
      coachInstructions: '',
    }));
  };

  return {
    draft,
    selectedExerciseKey,
    setSelectedExerciseKey,
    canAdd,
    setField,
    buildItem,
    resetAfterAdd,
  };
}
