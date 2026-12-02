import { Plus } from 'lucide-react';
import SelectModalField from '@/components/SelectModalField';
import { formatMuscleName } from '@/domain/exerciseDefinition';
import type { RoutineProgramMode } from '@/domain/routineAssignment';
import type { ExerciseDraftFields, SelectedExercise } from '@/domain/routineProgramDraft';

interface RoutineExerciseComposerProps {
  availableExercises: SelectedExercise[];
  canAdd: boolean;
  draft: ExerciseDraftFields;
  fieldClass: string;
  libraryStatus: 'loading' | 'loaded' | 'error';
  onAdd: () => void;
  onFieldChange: <Key extends keyof ExerciseDraftFields>(key: Key, value: ExerciseDraftFields[Key]) => void;
  onSelectedExerciseKeyChange: (key: string) => void;
  programMode: RoutineProgramMode;
  selectedExerciseKey: string;
}

export default function RoutineExerciseComposer({
  availableExercises,
  canAdd,
  draft,
  fieldClass,
  libraryStatus,
  onAdd,
  onFieldChange,
  onSelectedExerciseKeyChange,
  programMode,
  selectedExerciseKey,
}: RoutineExerciseComposerProps) {
  return (
    <div className="space-y-3 border-t border-zinc-800 pt-3">
      <label className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        Añadir ejercicio
        <SelectModalField
          ariaLabel="Ejercicio para la rutina"
          className="mt-1.5"
          disabled={libraryStatus !== 'loaded'}
          modalTitle="Seleccionar ejercicio"
          onChange={onSelectedExerciseKeyChange}
          options={availableExercises.map(({ source, exercise }) => ({
            value: `${source}:${exercise.id}`,
            label: exercise.name,
            description: `${source === 'catalog' ? 'Catálogo general' : 'Mi gimnasio'} · ${exercise.primaryMuscles.map(formatMuscleName).join(', ')}`,
          }))}
          placeholder={libraryStatus === 'loading' ? 'Cargando biblioteca…' : 'Selecciona del catálogo o del gimnasio'}
          value={selectedExerciseKey}
        />
      </label>
      <div className={`grid grid-cols-2 gap-2 ${programMode === 'CYCLE' ? 'sm:grid-cols-2' : 'sm:grid-cols-4'}`}>
        <label className="text-[10px] text-zinc-500">Series<input aria-label="Series" className={`${fieldClass} mt-1`} type="number" min="1" max="50" value={draft.prescribedSets} onChange={(event) => onFieldChange('prescribedSets', event.target.value)} /></label>
        {programMode === 'SINGLE_DAY' && <>
          <label className="text-[10px] text-zinc-500">Repeticiones<input aria-label="Repeticiones" className={`${fieldClass} mt-1`} value={draft.prescribedReps} onChange={(event) => onFieldChange('prescribedReps', event.target.value)} /></label>
          <label className="text-[10px] text-zinc-500">Carga objetivo<input aria-label="Carga objetivo" className={`${fieldClass} mt-1`} value={draft.targetLoad} onChange={(event) => onFieldChange('targetLoad', event.target.value)} placeholder="Ej. 20 kg" /></label>
        </>}
        <label className="text-[10px] text-zinc-500">Descanso<input aria-label="Descanso" className={`${fieldClass} mt-1`} value={draft.rest} onChange={(event) => onFieldChange('rest', event.target.value)} /></label>
      </div>
      <label className="block text-[10px] text-zinc-500">Instrucciones del coach<textarea aria-label="Instrucciones del coach" className={`${fieldClass} mt-1 min-h-20 resize-y`} maxLength={2000} value={draft.coachInstructions} onChange={(event) => onFieldChange('coachInstructions', event.target.value)} placeholder="Indicaciones específicas para la alumna" /></label>
      {programMode === 'CYCLE' && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="text-[10px] text-zinc-500">Reps base<input className={`${fieldClass} mt-1`} min="1" step="1" type="number" value={draft.baseRepetitions} onChange={(event) => onFieldChange('baseRepetitions', event.target.value)} /></label>
          <label className="text-[10px] text-zinc-500">+ reps<input aria-label="Incremento reps" className={`${fieldClass} mt-1`} min="0" step="1" type="number" value={draft.repetitionsIncrement} onChange={(event) => onFieldChange('repetitionsIncrement', event.target.value)} /></label>
          <fieldset className="min-w-0">
            <legend className="text-[10px] text-zinc-500">Peso base</legend>
            <div className="mt-1 flex min-w-0 gap-1">
              <input aria-label="Peso base" className={`${fieldClass} mt-0 min-w-0 flex-1`} min="0" step="1" type="number" value={draft.baseLoad} onChange={(event) => onFieldChange('baseLoad', event.target.value)} placeholder="Peso corporal" />
              <select aria-label="Unidad de peso base" className="w-20 shrink-0 rounded-xl border border-zinc-800 bg-zinc-950 px-2 py-2.5 text-xs text-zinc-200 focus:border-brand-500 focus:outline-none disabled:opacity-60" value={draft.loadUnit} disabled={draft.baseLoad === ''} onChange={(event) => onFieldChange('loadUnit', event.target.value as 'lbs' | 'kg')}><option value="kg">kg</option><option value="lbs">lbs</option></select>
            </div>
          </fieldset>
          <label className="text-[10px] text-zinc-500">+ peso<input aria-label="Incremento peso" className={`${fieldClass} mt-1`} min="0" step="1" type="number" value={draft.loadIncrement} disabled={draft.baseLoad === ''} onChange={(event) => onFieldChange('loadIncrement', event.target.value)} /></label>
        </div>
      )}
      <button className="flex min-h-9 items-center gap-1.5 rounded-xl border border-brand-800 px-3 text-xs font-semibold text-brand-300 hover:bg-brand-950/40 disabled:cursor-not-allowed disabled:opacity-40" disabled={!canAdd} onClick={onAdd} type="button">
        <Plus size={14} /> Agregar a la rutina
      </button>
    </div>
  );
}
