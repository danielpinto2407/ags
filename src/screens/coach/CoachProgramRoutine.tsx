import { useEffect, useMemo, useRef, useState } from 'react';
import { Users } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import ConfirmModal from '@/components/ConfirmModal';
import FeedbackMessage from '@/components/FeedbackMessage';
import Header from '@/components/Header';
import LoadingState from '@/components/LoadingState';
import { useCoachMembers } from '@/app/useCoachMembers';
import { useCoachRoutineAssignments } from '@/app/useCoachRoutineAssignments';
import { useExerciseLibrary } from '@/app/useExerciseLibrary';
import { useRoutineExerciseComposer } from '@/app/useRoutineExerciseComposer';
import { useRoutineProgramDraft } from '@/app/useRoutineProgramDraft';
import type { Profile } from '@/domain/profile';
import { localDateInputValue } from '@/domain/localDate';
import type { RoutineProgramMode } from '@/domain/routineAssignment';
import { toTrainingProgramInput, validateProgramDraft } from '@/domain/routineProgramDraft';
import RoutineProgramConfig from '@/screens/coach/routine/RoutineProgramConfig';
import RoutineCycleRail from '@/screens/coach/routine/RoutineCycleRail';
import RoutineDayExercisesSection from '@/screens/coach/routine/RoutineDayExercisesSection';
import RoutineExerciseComposer from '@/screens/coach/routine/RoutineExerciseComposer';
import RoutineProgramActions from '@/screens/coach/routine/RoutineProgramActions';

interface CoachProgramRoutineProps {
  profile: Profile;
}

const fieldClass = 'w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-200 focus:border-brand-500 focus:outline-none disabled:opacity-60';

export default function CoachProgramRoutine({ profile }: CoachProgramRoutineProps) {
  const tenantId = profile.tenant_id;
  const cycleRoutinesRailRef = useRef<HTMLDivElement>(null);
  const [selectedDate, setSelectedDate] = useState(localDateInputValue);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [programMode, setProgramMode] = useState<RoutineProgramMode>('SINGLE_DAY');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const membersQuery = useCoachMembers(profile.id);
  const library = useExerciseLibrary(tenantId ?? '', profile.id);
  const assignmentsQuery = useCoachRoutineAssignments(tenantId ?? '', profile.id, selectedDate);
  const assignmentsLoaded = assignmentsQuery.state.status === 'loaded';
  const activeMembers = membersQuery.state.members.filter((member) => member.status === 'ACTIVE');
  const selectedAssignment = assignmentsQuery.state.assignments.find(
    (assignment) => assignment.studentId === selectedStudentId
      && assignment.programMode === programMode
      && (programMode === 'CYCLE' || assignment.scheduledFor === selectedDate)
  );
  const isPublished = selectedAssignment?.status === 'PUBLISHED';
  const availableExercises = useMemo(() => [
    ...library.state.catalog.map((exercise) => ({ source: 'catalog' as const, exercise })),
    ...library.state.tenantExercises.map((exercise) => ({ source: 'tenant' as const, exercise })),
  ], [library.state]);

  const program = useRoutineProgramDraft(programMode, assignmentsLoaded, selectedAssignment);
  const composer = useRoutineExerciseComposer(programMode, availableExercises);

  useEffect(() => {
    if (!selectedStudentId && activeMembers.length > 0) setSelectedStudentId(activeMembers[0].id);
  }, [activeMembers, selectedStudentId]);

  useEffect(() => {
    if (assignmentsLoaded) setActionError(null);
  }, [assignmentsLoaded, selectedAssignment]);

  if (!tenantId) {
    return (
      <div className="space-y-4">
        <Header title="Programar Rutina" subtitle="No pudimos abrir tu espacio de entrenamiento" />
        <p className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-4 text-sm text-rose-300" role="alert">
          Vuelve a iniciar sesión para cargar el espacio de tu gimnasio.
        </p>
      </div>
    );
  }

  const editable = !isPublished && !saving;
  const canPublish = program.items.length > 0 && program.incompleteCycleDays.length === 0;
  const scrollCycleRoutineCards = (direction: -1 | 1) => {
    const rail = cycleRoutinesRailRef.current;
    if (!rail) return;
    rail.scrollLeft += direction * Math.max(160, rail.clientWidth * 0.8);
  };

  const addExercise = () => {
    const item = composer.buildItem();
    if (!item) return;
    program.updateItems((current) => [...current, item]);
    composer.resetAfterAdd();
    setActionError(null);
  };

  const saveDraft = async (publishAfterSave: boolean) => {
    if (!assignmentsLoaded) {
      setActionError('Espera a que termine de cargar la programación de esta fecha antes de guardar.');
      return;
    }
    if (!selectedStudentId) {
      setActionError('Selecciona una alumna activa para continuar.');
      return;
    }
    if (isPublished) return;
    const validationError = validateProgramDraft({
      programMode,
      selectedDate,
      title: program.title,
      additionalCycleRepeatsDraft: program.additionalCycleRepeatsDraft,
      cycleDayCountDraft: program.cycleDayCountDraft,
      prescribedSetsDraft: composer.draft.prescribedSets,
      items: program.items,
      days: program.days,
    });
    if (validationError) {
      setActionError(validationError);
      return;
    }

    setSaving(true);
    setActionError(null);
    setNotice(null);
    try {
      const assignmentId = await assignmentsQuery.saveTrainingProgramDraft(toTrainingProgramInput({
        assignmentId: selectedAssignment?.id ?? null,
        studentId: selectedStudentId,
        programMode,
        selectedDate,
        title: program.title,
        additionalCycleRepeatsDraft: program.additionalCycleRepeatsDraft,
        days: program.days,
        activeDay: program.activeDay,
      }));
      if (publishAfterSave) {
        await assignmentsQuery.publish(assignmentId);
        setNotice('Rutina publicada. La alumna ya puede verla.');
      } else {
        setNotice('Borrador guardado.');
      }
      assignmentsQuery.reload();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo guardar la rutina.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Header title="Programar Rutina" subtitle="Asigna una fecha o crea un ciclo de entrenamiento" />

      {membersQuery.state.status === 'error' && <p className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-300" role="alert">{membersQuery.state.message}</p>}
      {library.state.status === 'error' && <p className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-300" role="alert">{library.state.message}</p>}
      {assignmentsQuery.state.status === 'error' && <p className="rounded-xl border border-rose-900/60 bg-rose-950/20 p-3 text-xs text-rose-300" role="alert">{assignmentsQuery.state.message}</p>}

      <RoutineProgramConfig
        activeMembers={activeMembers}
        additionalCycleRepeatsDraft={program.additionalCycleRepeatsDraft}
        cycleDayCountDraft={program.cycleDayCountDraft}
        daysLength={program.days.length}
        editable={editable}
        fieldClass={fieldClass}
        membersLoading={membersQuery.state.status === 'loading'}
        onCycleAdditionalChange={program.setAdditionalCycleRepeatsDraft}
        onCycleAdditionalCommit={program.commitAdditionalCycleRepeats}
        onCycleDayCountChange={program.changeCycleDayCount}
        onCycleDayCountCommit={program.commitCycleDayCount}
        onDateChange={setSelectedDate}
        onModeChange={setProgramMode}
        onStudentChange={setSelectedStudentId}
        programMode={programMode}
        selectedDate={selectedDate}
        selectedStudentId={selectedStudentId}
      />

      {membersQuery.state.status === 'loaded' && activeMembers.length === 0 && (
        <EmptyState icon={Users} title="No hay alumnas activas disponibles" description="Invita o reactiva una alumna para continuar." compact />
      )}

      {selectedStudentId && (
        <>
          {assignmentsQuery.state.status === 'loading' && (
            <LoadingState compact message="Cargando programación…" />
          )}

          {isPublished && (
            <p className="rounded-xl border border-emerald-900/50 bg-emerald-950/20 p-3 text-xs text-emerald-300" role="status">
              Esta rutina ya está publicada y no se puede cambiar. Si necesitas modificarla, crea una nueva programación.
            </p>
          )}

          {programMode === 'CYCLE' && (
            <RoutineCycleRail
              activeDay={program.activeDay}
              days={program.days}
              editable={editable}
              fieldClass={fieldClass}
              incompleteCycleDays={program.incompleteCycleDays}
              onActiveTitleChange={(value) => {
                if (program.activeDay) program.updateDay(program.activeDay.position, (day) => ({ ...day, title: value }));
              }}
              onScroll={scrollCycleRoutineCards}
              onSelectedDayChange={program.setSelectedDayPosition}
              onTitleChange={program.setTitle}
              railRef={cycleRoutinesRailRef}
              selectedDayPosition={program.selectedDayPosition}
              title={program.title}
            />
          )}

          {programMode === 'SINGLE_DAY' && (
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
              Nombre de la rutina
              <input className={`${fieldClass} mt-1.5`} maxLength={120} value={program.title} onChange={(event) => program.setTitle(event.target.value)} disabled={!editable} />
            </label>
          )}

          <RoutineDayExercisesSection
            editable={editable}
            fieldClass={fieldClass}
            items={program.items}
            onMove={program.moveItem}
            onRemove={(itemIndex) => program.updateItems((current) => current.filter((_, entryIndex) => entryIndex !== itemIndex))}
            onUpdate={(itemIndex, patch) => program.updateItems((current) => current.map((entry, entryIndex) => entryIndex === itemIndex ? { ...entry, ...patch } : entry))}
            programMode={programMode}
            selectedDate={selectedDate}
            selectedDayPosition={program.selectedDayPosition}
          >
            {editable && (
              <RoutineExerciseComposer
                availableExercises={availableExercises}
                canAdd={composer.canAdd}
                draft={composer.draft}
                fieldClass={fieldClass}
                libraryStatus={library.state.status}
                onAdd={addExercise}
                onFieldChange={composer.setField}
                onSelectedExerciseKeyChange={composer.setSelectedExerciseKey}
                programMode={programMode}
                selectedExerciseKey={composer.selectedExerciseKey}
              />
            )}
          </RoutineDayExercisesSection>

          {actionError && <FeedbackMessage kind="error" message={actionError} />}
          {notice && <FeedbackMessage kind="success" message={notice} />}

          {!isPublished && (
            <RoutineProgramActions
              canPublish={canPublish}
              disabled={!assignmentsLoaded}
              onSave={(publishAfterSave) => void saveDraft(publishAfterSave)}
              saving={saving}
            />
          )}
        </>
      )}
      {program.cycleReduction && (
        <ConfirmModal
          title="Reducir el ciclo"
          message={program.cycleReduction.message}
          confirmLabel="Reducir ciclo"
          danger
          onClose={program.cancelCycleReduction}
          onConfirm={program.confirmCycleReduction}
        />
      )}
    </div>
  );
}
