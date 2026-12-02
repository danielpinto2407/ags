import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStudentRoutineAssignment } from '@/app/useStudentRoutineAssignment';
import LoadingState from '@/components/LoadingState';
import FeedbackMessage from '@/components/FeedbackMessage';
import StudentTrainingExerciseCard from '@/screens/student/training/StudentTrainingExerciseCard';
import StudentTrainingHeader from '@/screens/student/training/StudentTrainingHeader';
import StudentWhatsappContact from '@/components/StudentWhatsappContact';
import { studentExecutionDateInputValue } from '@/domain/localDate';
import {
  calculateCycleExerciseTarget,
  getCurrentCycleIteration,
  getNextCycleSlotAttempt,
  isCycleSlotAvailable,
} from '@/domain/trainingCycle';
import { createEmptyExercisePerformance, validateActualExercisePerformance } from '@/domain/workoutExecution';
import type { ActualExercisePerformance } from '@/domain/workoutExecution';
import type { Profile } from '@/domain/profile';
import type { StudentRoutineTarget } from '@/types';

interface StudentTrainingScreenProps {
  profile: Profile;
  target: StudentRoutineTarget;
  onBack: () => void;
}

export default function StudentTrainingScreen({ profile, target, onBack }: StudentTrainingScreenProps) {
  const [drafts, setDrafts] = useState<Record<string, ActualExercisePerformance>>({});
  const [savingItemId, setSavingItemId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const tenantId = profile.tenant_id ?? '';
  const { state, savePerformance } = useStudentRoutineAssignment(profile.id, tenantId, target.executionDate);
  const assignment = state.assignments.find(({ id }) => id === target.assignmentId) ?? null;
  const day = assignment?.days.find(({ position }) => position === target.cycleDayPosition) ?? null;
  const execution = state.execution
    && state.execution.assignmentId === assignment?.id
    && state.execution.cycleDayId === day?.id
    ? state.execution
    : null;
  const isCurrentDate = target.executionDate === studentExecutionDateInputValue();
  const dailyExecutionTaken = Boolean(state.execution && !execution);
  const editable = execution
    ? true
    : isCurrentDate && !dailyExecutionTaken;
  const history = day ? state.cycleSlotHistory[day.id] : undefined;
  const cycleIteration = assignment?.programMode === 'CYCLE'
    ? getCurrentCycleIteration(assignment.days.map(
      (cycleDay) => state.cycleSlotHistory[cycleDay.id]?.terminalAttemptCount ?? 0
    ))
    : null;
  const cycleSlotAvailable = assignment?.programMode !== 'CYCLE' || !day || !cycleIteration
    ? true
    : isCycleSlotAvailable(
      assignment.additionalCycleRepeats,
      history?.attemptCount ?? 0,
      history?.terminalAttemptCount ?? 0,
      cycleIteration
    );
  const attemptsExhausted = Boolean(
    assignment?.programMode === 'CYCLE'
    && !execution
    && getNextCycleSlotAttempt(assignment.additionalCycleRepeats, history?.attemptCount ?? 0) === null
  );
  const canRegister = editable && (Boolean(execution) || (!attemptsExhausted && cycleSlotAvailable));

  const getPerformance = (itemId: string): ActualExercisePerformance => (
    drafts[itemId]
    ?? execution?.performances[itemId]
    ?? createEmptyExercisePerformance(itemId, day?.items.find(({ id }) => id === itemId)?.prescribedSets ?? 1)
  );

  const updatePerformance = (
    itemId: string,
    update: (performance: ActualExercisePerformance) => ActualExercisePerformance
  ) => {
    setDrafts((current) => ({
      ...current,
      [itemId]: update(current[itemId] ?? getPerformance(itemId)),
    }));
    setActionError(null);
  };

  const updateSet = (
    itemId: string,
    setNumber: number,
    update: (set: ActualExercisePerformance['sets'][number]) => ActualExercisePerformance['sets'][number]
  ) => updatePerformance(itemId, (current) => ({
    ...current,
    sets: current.sets.map((set) => set.setNumber === setNumber ? update(set) : set),
  }));

  const registerExercise = async (item: NonNullable<typeof day>['items'][number]) => {
    if (!assignment || !day || !canRegister || assignment.status !== 'PUBLISHED') return;
    const performance = getPerformance(item.id);
    try {
      validateActualExercisePerformance(performance, item.baseLoad !== null || item.targetLoad.trim() !== '');
      if (!performance.sets.some(({ completed }) => completed)) {
        throw new Error('Marca al menos una serie realizada antes de guardar.');
      }
      setSavingItemId(item.id);
      setActionError(null);
      setNotice(null);
      const saved = await savePerformance(assignment.id, day.position, performance, execution?.id ?? null);
      setDrafts((current) => {
        const next = { ...current };
        delete next[item.id];
        return next;
      });
      setNotice(saved.status === 'COMPLETED'
        ? 'Entrenamiento completado. Tus resultados quedaron registrados.'
        : execution?.status === 'COMPLETED' || execution?.status === 'CLOSED_INCOMPLETE'
          ? 'Corrección guardada. El estado final del entrenamiento se conserva.'
          : 'Series guardadas. Puedes continuar con el siguiente ejercicio.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo registrar el ejercicio.');
    } finally {
      setSavingItemId(null);
    }
  };

  if (state.status === 'loading' && !assignment) {
    return (
      <>
        <div className="sticky top-0 z-30 flex justify-end pb-2" style={{ backgroundColor: 'var(--tenant-background)' }}><StudentWhatsappContact /></div>
        <LoadingState className="min-h-[55vh]" message="Cargando entrenamiento…" />
      </>
    );
  }

  if (state.status === 'error' || !assignment || !day) {
    return (
      <div className="space-y-4">
        <div className="sticky top-0 z-30 flex items-center justify-between gap-2 pb-2" style={{ backgroundColor: 'var(--tenant-background)' }}>
          <button className="flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-300" onClick={onBack} type="button">
            <ArrowLeft aria-hidden="true" size={17} /> Entrenar
          </button>
          <StudentWhatsappContact />
        </div>
        <FeedbackMessage
          kind="error"
          message={state.status === 'error' ? state.message : 'Este entrenamiento ya no está disponible.'}
        />
      </div>
    );
  }

  const readOnlyMessage = execution?.status === 'COMPLETED'
    ? 'Terminaste este entrenamiento. Puedes revisar y corregir tus resultados.'
    : execution?.status === 'CLOSED_INCOMPLETE'
      ? 'Este entrenamiento quedó incompleto. Puedes revisar y corregir lo registrado sin cambiar su estado final.'
      : !isCurrentDate
        ? 'Puedes consultar este entrenamiento y tus resultados.'
        : dailyExecutionTaken
          ? 'Ya registraste otro entrenamiento hoy. Este estará disponible otro día.'
          : attemptsExhausted
            ? 'Ya completaste las veces disponibles para este día del ciclo.'
            : !cycleSlotAvailable
              ? 'Este entrenamiento estará disponible cuando termines los demás de este ciclo.'
            : null;

  return (
    <div className="space-y-4 pb-2">
      <StudentTrainingHeader
        assignmentTitle={assignment.title}
        dayTitle={day.title}
        execution={execution}
        executionDate={target.executionDate}
        onBack={onBack}
        programMode={assignment.programMode}
        readOnlyMessage={readOnlyMessage}
      />

      <section aria-label="Ejercicios del entrenamiento" className="space-y-3">
        {day.items.map((item) => {
          const performance = getPerformance(item.id);
          const completedRunsBeforeExecution = Math.max(
            0,
            (history?.completedRuns ?? 0) - (execution?.status === 'COMPLETED' ? 1 : 0)
          );
          const progressionTarget = assignment.programMode === 'CYCLE' && item.baseRepetitions !== null
            ? calculateCycleExerciseTarget({
              exerciseItemId: item.id,
              baseRepetitions: item.baseRepetitions,
              repetitionsIncrement: item.repetitionsIncrement,
              baseLoad: item.baseLoad,
              loadIncrement: item.loadIncrement,
              loadUnit: item.loadUnit,
            }, completedRunsBeforeExecution)
            : null;
          return (
            <StudentTrainingExerciseCard
              key={item.id}
              item={item}
              performance={performance}
              progressionTarget={progressionTarget}
              canRegister={canRegister}
              saving={savingItemId === item.id}
              executionStatus={execution?.status ?? null}
              savedCompleted={(execution?.performances[item.id]?.sets.filter(({ completed }) => completed).length ?? 0) >= item.prescribedSets}
              onUpdateSet={(setNumber, update) => updateSet(item.id, setNumber, update)}
              onRegister={() => void registerExercise(item)}
            />
          );
        })}
      </section>

      {actionError && <p className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-3 text-sm text-rose-200" role="alert">{actionError}</p>}
      {notice && <p className="rounded-xl border border-brand-800 bg-brand-950 p-3 text-sm text-brand-100" role="status">{notice}</p>}
    </div>
  );
}
