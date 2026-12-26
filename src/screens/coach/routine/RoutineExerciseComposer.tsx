import { Plus } from 'lucide-react';
import AppInput from '@/components/AppInput';
import AppTextarea from '@/components/AppTextarea';
import LoadWithUnitField from '@/components/LoadWithUnitField';
import SelectModalField from '@/components/SelectModalField';
import { formatMuscleName } from '@/domain/exerciseDefinition';
import type { RoutineProgramMode } from '@/domain/routineAssignment';
import type { ExerciseDraftFields, SelectedExercise } from '@/domain/routineProgramDraft';

interface RoutineExerciseComposerProps {
  availableExercises: SelectedExercise[];
  canAdd: boolean;
  draft: ExerciseDraftFields;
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
        <label className="text-[10px] text-zinc-500">Series<AppInput aria-label="Series" className="mt-1" type="number" min="1" max="50" value={draft.prescribedSets} onChange={(event) => onFieldChange('prescribedSets', event.target.value)} /></label>
        {programMode === 'SINGLE_DAY' && <>
          <label className="text-[10px] text-zinc-500">Repeticiones<AppInput aria-label="Repeticiones" className="mt-1" value={draft.prescribedReps} onChange={(event) => onFieldChange('prescribedReps', event.target.value)} /></label>
          <label className="text-[10px] text-zinc-500">Carga objetivo<AppInput aria-label="Carga objetivo" className="mt-1" value={draft.targetLoad} onChange={(event) => onFieldChange('targetLoad', event.target.value)} placeholder="Ej. 20 kg" /></label>
        </>}
        <label className="text-[10px] text-zinc-500">Descanso<AppInput aria-label="Descanso" className="mt-1" value={draft.rest} onChange={(event) => onFieldChange('rest', event.target.value)} /></label>
      </div>
      <label className="block text-[10px] text-zinc-500">Instrucciones del coach<AppTextarea aria-label="Instrucciones del coach" className="mt-1 min-h-20 resize-y" maxLength={2000} value={draft.coachInstructions} onChange={(event) => onFieldChange('coachInstructions', event.target.value)} placeholder="Indicaciones específicas para la alumna" /></label>
      {programMode === 'CYCLE' && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="text-[10px] text-zinc-500">Reps base<AppInput aria-label="Reps base" className="mt-1" min="1" step="1" type="number" value={draft.baseRepetitions} onChange={(event) => onFieldChange('baseRepetitions', event.target.value)} /></label>
          <label className="text-[10px] text-zinc-500">+ reps<AppInput aria-label="Incremento reps" className="mt-1" min="0" step="1" type="number" value={draft.repetitionsIncrement} onChange={(event) => onFieldChange('repetitionsIncrement', event.target.value)} /></label>
          <fieldset className="min-w-0">
            <legend className="text-[10px] text-zinc-500">Peso base</legend>
            <LoadWithUnitField
              className="mt-1"
              onUnitChange={(unit) => onFieldChange('loadUnit', unit)}
              onValueChange={(value) => onFieldChange('baseLoad', value)}
              placeholder="Peso corporal"
              unit={draft.loadUnit}
              unitAriaLabel="Unidad de peso base"
              value={draft.baseLoad}
              valueAriaLabel="Peso base"
            />
          </fieldset>
          <label className="text-[10px] text-zinc-500">+ peso<AppInput aria-label="Incremento peso" className="mt-1" min="0" step="1" type="number" value={draft.loadIncrement} disabled={draft.baseLoad === ''} onChange={(event) => onFieldChange('loadIncrement', event.target.value)} /></label>
        </div>
      )}
      <button className="flex min-h-9 items-center gap-1.5 rounded-xl border border-brand-800 px-3 text-xs font-semibold text-brand-300 hover:bg-brand-950/40 disabled:cursor-not-allowed disabled:opacity-40" disabled={!canAdd} onClick={onAdd} type="button">
        <Plus size={14} /> Agregar a la rutina
      </button>
    </div>
  );
}
