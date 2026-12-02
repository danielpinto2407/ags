import { LoaderCircle, Save } from 'lucide-react';
import ExerciseVideoPreview from '@/components/ExerciseVideoPreview';
import TrainingSetFields from '@/screens/student/training/TrainingSetFields';
import { exerciseFocusLabels, exerciseMovementLabels } from '@/domain/exerciseDefinition';
import { formatEquipmentLabel } from '@/domain/exerciseEquipment';
import type { RoutineAssignmentItem } from '@/domain/routineAssignment';
import type { ActualExercisePerformance, ActualSetPerformance } from '@/domain/workoutExecution';

interface CycleProgressionTarget {
  repetitions: number;
  load: number | null;
  loadUnit: 'kg' | 'lbs' | null;
}

interface StudentTrainingExerciseCardProps {
  item: RoutineAssignmentItem;
  performance: ActualExercisePerformance;
  progressionTarget: CycleProgressionTarget | null;
  canRegister: boolean;
  saving: boolean;
  executionStatus: 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED_INCOMPLETE' | null;
  savedCompleted: boolean;
  onUpdateSet: (setNumber: number, update: (set: ActualSetPerformance) => ActualSetPerformance) => void;
  onRegister: () => void;
}

export default function StudentTrainingExerciseCard({
  item,
  performance,
  progressionTarget,
  canRegister,
  saving,
  executionStatus,
  savedCompleted,
  onUpdateSet,
  onRegister,
}: StudentTrainingExerciseCardProps) {
  const completedSetCount = performance.sets.filter(({ completed }) => completed).length;
  const itemCompleted = performance.sets.length
    ? completedSetCount === item.prescribedSets
    : Boolean(performance.legacyRecord?.completed);
  const requiresLoad = item.baseLoad !== null || item.targetLoad.trim() !== '';

  return (
    <details className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900" key={item.id}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400">
        <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${itemCompleted ? 'bg-brand-900 text-brand-100' : 'bg-zinc-800 text-zinc-300'}`}>
          {completedSetCount}/{item.prescribedSets}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-white">{item.exercise.name}</span>
          <span className="mt-0.5 block truncate text-xs text-zinc-400">
            Programado: {item.prescribedSets} × {progressionTarget?.repetitions ?? item.prescribedReps}
            {progressionTarget
              ? progressionTarget.load === null ? ' · Sin carga' : ` · ${progressionTarget.load} ${progressionTarget.loadUnit}`
              : item.targetLoad ? ` · ${item.targetLoad}` : ''}
          </span>
        </span>
        {itemCompleted && <span className="shrink-0 text-[10px] font-semibold text-brand-200">Completo</span>}
      </summary>

      <div className="space-y-4 border-t border-zinc-800 px-4 py-4">
        <div className="flex flex-wrap gap-1.5 text-[10px] text-zinc-400">
          {item.exercise.equipment.map((equipment) => (
            <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1" key={equipment}>{formatEquipmentLabel(equipment)}</span>
          ))}
          <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1">
            {exerciseFocusLabels[item.exercise.focus]} · {exerciseMovementLabels[item.exercise.movementPattern]}
          </span>
        </div>

        <details className="border-b border-zinc-800 pb-2">
          <summary className="min-h-10 cursor-pointer py-2 text-xs font-semibold text-brand-300">Ver explicación y video</summary>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{item.exercise.instructions}</p>
          {item.exercise.tips && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{item.exercise.tips}</p>}
          {item.coachInstructions && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">{item.coachInstructions}</p>}
          <p className="mt-2 text-xs text-zinc-400">Descanso: {item.rest}</p>
          <ExerciseVideoPreview className="mt-3" title={item.exercise.name} videoUrl={item.exercise.videoUrl} />
        </details>

        {performance.legacyRecord && performance.sets.every(({ completed }) => !completed) && (
          <p className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-xs leading-relaxed text-zinc-300">
            Registro anterior: {performance.legacyRecord.actualRepetitions ?? '—'} rep.
            {performance.legacyRecord.actualLoad !== null ? ` · ${performance.legacyRecord.actualLoad} ${performance.legacyRecord.loadUnit}` : ''}
            {performance.legacyRecord.rir !== null ? ` · RIR ${performance.legacyRecord.rir}` : ''}
            {performance.legacyRecord.rpePercent !== null ? ` · RPE ${performance.legacyRecord.rpePercent}%` : ''}
          </p>
        )}
        {performance.legacyRecord && performance.sets.some(({ completed }) => completed)
          && (performance.legacyRecord.rir !== null || performance.legacyRecord.rpePercent !== null) && (
            <p className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-xs leading-relaxed text-zinc-300">
              Esfuerzo guardado originalmente por ejercicio:
              {performance.legacyRecord.rir !== null ? ` RIR ${performance.legacyRecord.rir}` : ''}
              {performance.legacyRecord.rpePercent !== null ? ` · RPE ${performance.legacyRecord.rpePercent}%` : ''}
            </p>
          )}

        <div className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <h3 className="text-sm font-semibold text-white">Resultado por serie</h3>
            <span className="text-[10px] text-zinc-400">{requiresLoad ? 'Carga obligatoria' : 'Carga opcional'}</span>
          </div>
          {performance.sets.map((set) => {
            const terminalSetLocked = executionStatus !== null
              && executionStatus !== 'IN_PROGRESS'
              && set.completed;
            const controlsDisabled = !canRegister || saving;
            return (
              <TrainingSetFields
                key={set.setNumber}
                exerciseName={item.exercise.name}
                set={set}
                terminalLocked={terminalSetLocked}
                controlsDisabled={controlsDisabled}
                onUpdate={(update) => onUpdateSet(set.setNumber, update)}
              />
            );
          })}
          {canRegister && performance.sets.some(({ completed }) => completed) && (
            <button
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-bold text-white hover:bg-brand-action-hover disabled:cursor-wait disabled:opacity-50"
              disabled={saving}
              onClick={onRegister}
              type="button"
            >
              {saving ? <LoaderCircle aria-hidden="true" className="animate-spin" size={17} /> : <Save aria-hidden="true" size={17} />}
              {saving ? 'Guardando…' : executionStatus === 'COMPLETED' || executionStatus === 'CLOSED_INCOMPLETE' || savedCompleted ? 'Guardar corrección' : 'Guardar series'}
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
