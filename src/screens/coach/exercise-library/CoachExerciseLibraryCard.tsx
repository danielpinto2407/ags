import { Copy, Dumbbell, Pencil } from 'lucide-react';
import StatusToggle from '@/components/StatusToggle';
import ExerciseVideoPreview from '@/components/ExerciseVideoPreview';
import {
  exerciseDifficultyLabels,
  exerciseFocusLabels,
  exerciseMovementLabels,
  formatEquipmentLabel,
  formatMuscleName,
} from '@/domain/exerciseDefinition';
import type { ExerciseDefinition } from '@/domain/exerciseDefinition';

interface CoachExerciseLibraryCardProps {
  exercise: ExerciseDefinition;
  source: 'catalog' | 'gym';
  loading: boolean;
  onCopy: () => void;
  onEdit: () => void;
  onActiveChange: (active: boolean) => Promise<void>;
}

const difficultyColors = {
  BEGINNER: 'border-emerald-800/50 bg-emerald-950/30 text-emerald-300',
  INTERMEDIATE: 'border-amber-800/50 bg-amber-950/30 text-amber-300',
  ADVANCED: 'border-brand-800/50 bg-brand-950/30 text-brand-300',
} as const;

export default function CoachExerciseLibraryCard({ exercise, source, loading, onCopy, onEdit, onActiveChange }: CoachExerciseLibraryCardProps) {
  return (
    <article className={`min-w-0 rounded-2xl border bg-zinc-900 p-4 ${exercise.archivedAt ? 'border-zinc-800/60 opacity-70' : 'border-zinc-800'}`}>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-900/50 bg-brand-950/30 text-brand-300">
          <Dumbbell size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-display text-sm font-bold leading-snug text-white">{exercise.name}</h2>
          <p className="mt-1 text-[11px] text-zinc-400">{exercise.primaryMuscles.map(formatMuscleName).join(', ')}</p>
          {exercise.secondaryMuscles.length > 0 && <p className="mt-0.5 text-[10px] text-zinc-600">También: {exercise.secondaryMuscles.map(formatMuscleName).join(', ')}</p>}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-full border border-zinc-700 bg-zinc-800/60 px-2 py-0.5 text-[9px] text-zinc-300">{exerciseFocusLabels[exercise.focus]}</span>
        <span className={`rounded-full border px-2 py-0.5 text-[9px] ${difficultyColors[exercise.difficulty]}`}>{exerciseDifficultyLabels[exercise.difficulty]}</span>
        {exercise.equipment.map((item) => <span key={item} className="rounded-full border border-zinc-800 px-2 py-0.5 text-[9px] text-zinc-500">{formatEquipmentLabel(item)}</span>)}
      </div>
      <p className="mt-2 text-[10px] text-zinc-600">{exerciseMovementLabels[exercise.movementPattern]}</p>

      <details className="group mt-3 border-t border-zinc-800 pt-2.5">
        <summary className="cursor-pointer list-none text-[11px] font-medium text-brand-400 marker:hidden">Ver instrucciones</summary>
        <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-zinc-300">{exercise.instructions}</p>
        {exercise.tips && <p className="mt-2 whitespace-pre-wrap text-[11px] leading-relaxed text-amber-200/70">{exercise.tips}</p>}
        <ExerciseVideoPreview className="mt-3" title={exercise.name} videoUrl={exercise.videoUrl} />
      </details>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className={`text-[9px] font-semibold uppercase tracking-wide ${exercise.archivedAt ? 'text-zinc-500' : source === 'catalog' ? 'text-sky-300' : 'text-brand-300'}`}>
          {exercise.archivedAt ? 'Archivado' : source === 'catalog' ? 'Catálogo general' : exercise.sourceCatalogExerciseId ? 'Copia del catálogo' : 'Del gimnasio'}
        </span>
        {source === 'catalog' ? (
          <button
            className="flex min-h-8 items-center gap-1.5 rounded-lg border border-brand-800/70 px-2.5 text-[10px] font-semibold text-brand-300 transition-colors hover:bg-brand-950/40 disabled:opacity-50"
            disabled={loading}
            onClick={onCopy}
            type="button"
          >
            <Copy size={12} /> Copiar al gimnasio
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button aria-label={`Editar ${exercise.name}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white" onClick={onEdit} title="Editar" type="button">
              <Pencil size={14} />
            </button>
            <StatusToggle
              itemName={exercise.name}
              active={!exercise.archivedAt}
              activeLabel="Activo"
              inactiveLabel="Archivado"
              confirmActiveTitle="Archivar ejercicio"
              confirmInactiveTitle="Restaurar ejercicio"
              onChange={onActiveChange}
            />
          </div>
        )}
      </div>
    </article>
  );
}
