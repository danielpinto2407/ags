import { ChevronDown, Copy, Dumbbell, Pencil } from 'lucide-react';
import StatusToggle from '@/components/StatusToggle';
import ExerciseVideoPreview from '@/components/ExerciseVideoPreview';
import {
  exerciseDifficultyLabels,
  exerciseFocusLabels,
  exerciseMovementLabels,
  formatMuscleName,
} from '@/domain/exerciseDefinition';
import type { ExerciseDefinition } from '@/domain/exerciseDefinition';
import { formatEquipmentLabel } from '@/domain/exerciseEquipment';

interface CoachExerciseLibraryCardProps {
  exercise: ExerciseDefinition;
  equipmentLabels: Record<string, string>;
  source: 'catalog' | 'gym';
  expanded: boolean;
  loading: boolean;
  onToggle: () => void;
  onCopy: () => void;
  onEdit: () => void;
  onActiveChange: (active: boolean) => Promise<void>;
}

const difficultyColors = {
  BEGINNER: 'text-emerald-300',
  INTERMEDIATE: 'text-amber-300',
  ADVANCED: 'text-brand-300',
} as const;

function originLabel(exercise: ExerciseDefinition, source: 'catalog' | 'gym') {
  if (source === 'catalog') return 'Catálogo general';
  return exercise.sourceCatalogExerciseId ? 'Copia del catálogo' : 'Del gimnasio';
}

export default function CoachExerciseLibraryCard({ exercise, equipmentLabels, source, expanded, loading, onToggle, onCopy, onEdit, onActiveChange }: CoachExerciseLibraryCardProps) {
  const detailId = `exercise-detail-${exercise.id}`;

  return (
    <article className={`min-w-0 rounded-2xl border bg-zinc-900 ${exercise.archivedAt ? 'border-zinc-800/60 opacity-70' : 'border-zinc-800'}`}>
      <div className="flex items-center gap-2 p-2.5">
        <button
          aria-controls={detailId}
          aria-expanded={expanded}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl px-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400"
          onClick={onToggle}
          type="button"
        >
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-900/50 bg-brand-950/30 text-brand-300">
            <Dumbbell size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block break-words font-display text-sm font-bold leading-snug text-white">{exercise.name}</span>
            <span className="mt-0.5 flex items-baseline gap-1 text-xs text-zinc-400">
              <span className="min-w-0 truncate">{exercise.primaryMuscles.map(formatMuscleName).join(', ')}</span>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className={`shrink-0 ${difficultyColors[exercise.difficulty]}`}>{exerciseDifficultyLabels[exercise.difficulty]}</span>
            </span>
          </span>
          <ChevronDown aria-hidden="true" className={`shrink-0 text-zinc-500 transition-transform ${expanded ? 'rotate-180' : ''}`} size={16} />
        </button>

        {source === 'catalog' ? (
          <button
            aria-label={`Copiar ${exercise.name} al gimnasio`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-brand-800/70 text-brand-300 transition-colors hover:bg-brand-950/40 disabled:opacity-50"
            disabled={loading}
            onClick={onCopy}
            title="Copiar al gimnasio"
            type="button"
          >
            <Copy aria-hidden="true" size={15} />
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            <button aria-label={`Editar ${exercise.name}`} className="grid h-10 w-10 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white" onClick={onEdit} title="Editar" type="button">
              <Pencil aria-hidden="true" size={15} />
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

      {expanded && (
        <div className="space-y-3 border-t border-zinc-800 p-3.5" id={detailId}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
            <dt className="text-zinc-500">Origen</dt>
            <dd className="text-zinc-300">{exercise.archivedAt ? 'Archivado' : originLabel(exercise, source)}</dd>
            {exercise.secondaryMuscles.length > 0 && (
              <>
                <dt className="text-zinc-500">También</dt>
                <dd className="text-zinc-300">{exercise.secondaryMuscles.map(formatMuscleName).join(', ')}</dd>
              </>
            )}
            <dt className="text-zinc-500">Enfoque</dt>
            <dd className="text-zinc-300">{exerciseFocusLabels[exercise.focus]}</dd>
            <dt className="text-zinc-500">Movimiento</dt>
            <dd className="text-zinc-300">{exerciseMovementLabels[exercise.movementPattern]}</dd>
            {exercise.equipment.length > 0 && (
              <>
                <dt className="text-zinc-500">Equipo</dt>
                <dd className="text-zinc-300">{exercise.equipment.map((item) => formatEquipmentLabel(item, equipmentLabels)).join(', ')}</dd>
              </>
            )}
          </dl>
          <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-300">{exercise.instructions}</p>
          {exercise.tips && <p className="whitespace-pre-wrap text-xs leading-relaxed text-amber-200/80">{exercise.tips}</p>}
          <ExerciseVideoPreview title={exercise.name} videoUrl={exercise.videoUrl} />
        </div>
      )}
    </article>
  );
}
