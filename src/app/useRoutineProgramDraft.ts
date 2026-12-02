import { useEffect, useState } from 'react';
import type { RoutineAssignment, RoutineProgramMode } from '@/domain/routineAssignment';
import {
  DEFAULT_PROGRAM_TITLE,
  MAX_CYCLE_ROUTINES,
  fromAssignmentDays,
  type DraftDay,
  type DraftItem,
} from '@/domain/routineProgramDraft';

const isValidCycleRoutineCount = (value: number) => (
  Number.isSafeInteger(value) && value >= 1 && value <= MAX_CYCLE_ROUTINES
);

export function useRoutineProgramDraft(
  programMode: RoutineProgramMode,
  assignmentsLoaded: boolean,
  selectedAssignment: RoutineAssignment | undefined
) {
  const [cycleDayCountDraft, setCycleDayCountDraft] = useState('1');
  const [additionalCycleRepeatsDraft, setAdditionalCycleRepeatsDraft] = useState('0');
  const [selectedDayPosition, setSelectedDayPosition] = useState(1);
  const [title, setTitle] = useState(DEFAULT_PROGRAM_TITLE);
  const [days, setDays] = useState<DraftDay[]>([{ position: 1, title: 'Rutina', items: [] }]);
  const [cycleReduction, setCycleReduction] = useState<{ count: number; message: string } | null>(null);

  useEffect(() => {
    if (!assignmentsLoaded) return;
    setTitle(selectedAssignment?.title ?? DEFAULT_PROGRAM_TITLE);
    setDays(fromAssignmentDays(selectedAssignment));
    setCycleDayCountDraft(String(selectedAssignment?.cycleDayCount ?? 1));
    setAdditionalCycleRepeatsDraft(String(selectedAssignment?.additionalCycleRepeats ?? 0));
    setSelectedDayPosition(1);
  }, [assignmentsLoaded, selectedAssignment]);

  const activeDay = days.find((day) => day.position === selectedDayPosition) ?? days[0];
  const items = activeDay?.items ?? [];
  const incompleteCycleDays = programMode === 'CYCLE'
    ? days.filter((day) => day.items.length === 0)
    : [];

  const updateItems = (update: (current: DraftItem[]) => DraftItem[]) => {
    setDays((currentDays) => currentDays.map((day) => (
      day.position === selectedDayPosition ? { ...day, items: update(day.items) } : day
    )));
  };

  const updateDay = (position: number, update: (day: DraftDay) => DraftDay) => {
    setDays((current) => current.map((day) => (day.position === position ? update(day) : day)));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    updateItems((current) => {
      const reordered = [...current];
      [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
      return reordered;
    });
  };

  const applyCycleDayCount = (safeCount: number) => {
    setCycleDayCountDraft(String(safeCount));
    setDays((current) => Array.from({ length: safeCount }, (_, index) => {
      const position = index + 1;
      return current.find((day) => day.position === position) ?? {
        position,
        title: `Rutina ${position}`,
        items: [],
      };
    }));
    setSelectedDayPosition((currentPosition) => Math.min(currentPosition, safeCount));
  };

  const setCycleDayCount = (count: number) => {
    const safeCount = Math.min(MAX_CYCLE_ROUTINES, Math.max(1, count));
    const removedDaysWithExercises = days.filter((day) => day.position > safeCount && day.items.length > 0);
    if (removedDaysWithExercises.length > 0) {
      setCycleReduction({
        count: safeCount,
        message: `Reducir el ciclo a ${safeCount} ${safeCount === 1 ? 'rutina' : 'rutinas'} eliminará los ejercicios de ${removedDaysWithExercises.length === 1 ? 'una rutina' : `${removedDaysWithExercises.length} rutinas`}.`,
      });
      return;
    }
    applyCycleDayCount(safeCount);
  };

  const changeCycleDayCount = (rawValue: string) => {
    setCycleDayCountDraft(rawValue);
    const nextCount = Number(rawValue);
    if (rawValue !== '' && isValidCycleRoutineCount(nextCount)) setCycleDayCount(nextCount);
  };

  const commitCycleDayCount = () => {
    if (!isValidCycleRoutineCount(Number(cycleDayCountDraft))) setCycleDayCountDraft(String(days.length));
  };

  const commitAdditionalCycleRepeats = () => {
    const repeats = Number(additionalCycleRepeatsDraft);
    if (!Number.isSafeInteger(repeats) || repeats < 0 || repeats > MAX_CYCLE_ROUTINES) setAdditionalCycleRepeatsDraft('0');
  };

  const cancelCycleReduction = () => {
    setCycleReduction(null);
    setCycleDayCountDraft(String(days.length));
  };

  const confirmCycleReduction = () => {
    if (!cycleReduction) return;
    applyCycleDayCount(cycleReduction.count);
    setCycleReduction(null);
  };

  return {
    title,
    setTitle,
    days,
    activeDay,
    items,
    incompleteCycleDays,
    selectedDayPosition,
    setSelectedDayPosition,
    cycleDayCountDraft,
    additionalCycleRepeatsDraft,
    setAdditionalCycleRepeatsDraft,
    cycleReduction,
    updateItems,
    updateDay,
    moveItem,
    changeCycleDayCount,
    commitCycleDayCount,
    commitAdditionalCycleRepeats,
    cancelCycleReduction,
    confirmCycleReduction,
  };
}
