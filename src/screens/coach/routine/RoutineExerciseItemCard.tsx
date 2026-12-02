import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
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
  fieldClass: string;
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
  fieldClass,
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
              <label className="text-[9px] text-zinc-500">Reps base<input aria-label={`Repeticiones base de ${item.exercise.name}`} className={`${fieldClass} mt-1`} min="1" step="1" type="number" value={item.baseRepetitions ?? ''} onChange={(event) => onUpdate(index, { baseRepetitions: event.target.value === '' ? null : Number(event.target.value), prescribedReps: event.target.value })} /></label>
              <label className="text-[9px] text-zinc-500">+ reps<input aria-label={`Incremento de repeticiones de ${item.exercise.name}`} className={`${fieldClass} mt-1`} min="0" step="1" type="number" value={item.repetitionsIncrement ?? ''} onChange={(event) => onUpdate(index, { repetitionsIncrement: event.target.value === '' ? null : Number(event.target.value) })} /></label>
              <fieldset className="min-w-0">
                <legend className="text-[9px] text-zinc-500">Peso base</legend>
                <div className="mt-1 flex min-w-0 gap-1">
                  <input aria-label={`Peso base de ${item.exercise.name}`} className={`${fieldClass} mt-0 min-w-0 flex-1`} min="0" step="1" type="number" value={item.baseLoad ?? ''} onChange={(event) => onUpdate(index, { baseLoad: event.target.value === '' ? null : Number(event.target.value), targetLoad: event.target.value === '' ? '' : `${event.target.value} ${item.loadUnit ?? 'kg'}`, loadUnit: event.target.value === '' ? null : (item.loadUnit ?? 'kg') })} />
                  <select aria-label={`Unidad de peso de ${item.exercise.name}`} className="w-20 shrink-0 rounded-xl border border-zinc-800 bg-zinc-950 px-2 py-2.5 text-xs text-zinc-200 focus:border-brand-500 focus:outline-none disabled:opacity-60" value={item.loadUnit ?? 'kg'} disabled={item.baseLoad == null} onChange={(event) => onUpdate(index, { loadUnit: event.target.value as 'lbs' | 'kg', targetLoad: item.baseLoad === null ? '' : `${item.baseLoad} ${event.target.value}` })}>
                    <option value="kg">kg</option>
                    <option value="lbs">lbs</option>
                  </select>
                </div>
              </fieldset>
              <label className="text-[9px] text-zinc-500">+ peso<input aria-label={`Incremento de peso de ${item.exercise.name}`} className={`${fieldClass} mt-1`} min="0" step="1" type="number" value={item.loadIncrement ?? ''} disabled={item.baseLoad == null} onChange={(event) => onUpdate(index, { loadIncrement: event.target.value === '' ? null : Number(event.target.value) })} /></label>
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
