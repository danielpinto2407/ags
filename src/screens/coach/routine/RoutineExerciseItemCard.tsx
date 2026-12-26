import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import AppInput from '@/components/AppInput';
import LoadWithUnitField from '@/components/LoadWithUnitField';
import { formatMuscleName } from '@/domain/exerciseDefinition';
import type { RoutineExerciseSnapshot } from '@/domain/routineAssignment';

interface RoutineExerciseItem {
  source: string;
  sourceId: string;
  exercise: RoutineExerciseSnapshot;
  prescribedSets: number;
  prescribedReps: string;
  targetLoad: string;
  rest: string;
  coachInstructions?: string | null;
  baseRepetitions?: number | null;
  repetitionsIncrement?: number | null;
  baseLoad?: number | null;
  loadIncrement?: number | null;
  loadUnit?: 'kg' | 'lbs' | null;
}

interface RoutineExerciseItemPatch {
  baseRepetitions?: number | null;
  repetitionsIncrement?: number | null;
  baseLoad?: number | null;
  loadIncrement?: number | null;
  loadUnit?: 'kg' | 'lbs' | null;
  targetLoad?: string;
  prescribedReps?: string;
}

interface RoutineExerciseItemCardProps {
  item: RoutineExerciseItem;
  index: number;
  total: number;
  programMode: 'SINGLE_DAY' | 'CYCLE';
  editable: boolean;
  onUpdate: (index: number, patch: RoutineExerciseItemPatch) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (index: number) => void;
}

export default function RoutineExerciseItemCard({
  item,
  index,
  total,
  programMode,
  editable,
  onUpdate,
  onMove,
  onRemove,
}: RoutineExerciseItemCardProps) {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-zinc-100">{index + 1}. {item.exercise.name}</h3>
          <p className="mt-0.5 text-[10px] text-zinc-500">{item.exercise.primaryMuscles.map(formatMuscleName).join(', ')}</p>
          <p className="mt-1 text-[11px] text-zinc-400">
            {programMode === 'CYCLE'
              ? `${item.prescribedSets} × ${item.baseRepetitions ?? 'Reps base pendiente'} · ${item.baseLoad === null ? 'Peso corporal' : `${item.baseLoad} ${item.loadUnit ?? 'kg'}`} · +${item.repetitionsIncrement ?? 0} reps / +${item.loadIncrement ?? 0} ${item.loadUnit ?? 'kg'}`
              : `${item.prescribedSets} × ${item.prescribedReps} · ${item.targetLoad || 'Carga por definir'}`}
            {` · Descanso ${item.rest}`}
            {item.coachInstructions ? ` · Instrucciones: ${item.coachInstructions}` : ''}
          </p>
          {programMode === 'CYCLE' && editable && (
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="text-[9px] text-zinc-500">Reps base<AppInput aria-label={`Repeticiones base de ${item.exercise.name}`} className="mt-1" min="1" step="1" type="number" value={item.baseRepetitions ?? ''} onChange={(event) => onUpdate(index, { baseRepetitions: event.target.value === '' ? null : Number(event.target.value), prescribedReps: event.target.value })} /></label>
              <label className="text-[9px] text-zinc-500">+ reps<AppInput aria-label={`Incremento de repeticiones de ${item.exercise.name}`} className="mt-1" min="0" step="1" type="number" value={item.repetitionsIncrement ?? ''} onChange={(event) => onUpdate(index, { repetitionsIncrement: event.target.value === '' ? null : Number(event.target.value) })} /></label>
              <fieldset className="min-w-0">
                <legend className="text-[9px] text-zinc-500">Peso base</legend>
                <LoadWithUnitField
                  className="mt-1"
                  onUnitChange={(unit) => onUpdate(index, { loadUnit: unit, targetLoad: item.baseLoad == null ? '' : `${item.baseLoad} ${unit}` })}
                  onValueChange={(value) => onUpdate(index, { baseLoad: value === '' ? null : Number(value), targetLoad: value === '' ? '' : `${value} ${item.loadUnit ?? 'kg'}`, loadUnit: value === '' ? null : (item.loadUnit ?? 'kg') })}
                  unit={item.loadUnit ?? 'kg'}
                  unitAriaLabel={`Unidad de peso de ${item.exercise.name}`}
                  value={item.baseLoad == null ? '' : String(item.baseLoad)}
                  valueAriaLabel={`Peso base de ${item.exercise.name}`}
                />
              </fieldset>
              <label className="text-[9px] text-zinc-500">+ peso<AppInput aria-label={`Incremento de peso de ${item.exercise.name}`} className="mt-1" min="0" step="1" type="number" value={item.loadIncrement ?? ''} disabled={item.baseLoad == null} onChange={(event) => onUpdate(index, { loadIncrement: event.target.value === '' ? null : Number(event.target.value) })} /></label>
            </div>
          )}
        </div>
        {editable && (
          <div className="flex shrink-0 items-center gap-1">
            <button aria-label={`Subir ${item.exercise.name}`} className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white disabled:opacity-30" disabled={index === 0} onClick={() => onMove(index, -1)} title="Subir" type="button"><ArrowUp size={13} /></button>
            <button aria-label={`Bajar ${item.exercise.name}`} className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white disabled:opacity-30" disabled={index === total - 1} onClick={() => onMove(index, 1)} title="Bajar" type="button"><ArrowDown size={13} /></button>
            <button aria-label={`Quitar ${item.exercise.name}`} className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-600 hover:bg-rose-950/40 hover:text-rose-300" onClick={() => onRemove(index)} title="Quitar" type="button"><Trash2 size={13} /></button>
          </div>
        )}
      </div>
    </article>
  );
}
