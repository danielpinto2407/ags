import type { ReactNode } from 'react';
import { Dumbbell } from 'lucide-react';
import EmptyState from '@/components/EmptyState';
import RoutineExerciseItemCard from '@/screens/coach/routine/RoutineExerciseItemCard';
import { formatLocalDate } from '@/domain/localDate';
import type { RoutineProgramMode } from '@/domain/routineAssignment';
import type { DraftItem } from '@/domain/routineProgramDraft';

type ItemPatch = Partial<DraftItem>;

interface RoutineDayExercisesSectionProps {
  children?: ReactNode;
  editable: boolean;
  fieldClass: string;
  items: DraftItem[];
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, patch: ItemPatch) => void;
  programMode: RoutineProgramMode;
  selectedDate: string;
  selectedDayPosition: number;
}

export default function RoutineDayExercisesSection({
  children,
  editable,
  fieldClass,
  items,
  onMove,
  onRemove,
  onUpdate,
  programMode,
  selectedDate,
  selectedDayPosition,
}: RoutineDayExercisesSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
          {programMode === 'CYCLE' ? `Ejercicios · Rutina ${selectedDayPosition}` : `Ejercicios · ${formatLocalDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })}`}
        </h2>
        <span className="text-[10px] text-zinc-600">{items.length} en la rutina</span>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Dumbbell} title="Aún no agregas ejercicios" description="Selecciona ejercicios del catálogo para completar esta rutina." compact />
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => (
            <RoutineExerciseItemCard
              key={`${item.source}:${item.sourceId}:${index}`}
              item={item}
              index={index}
              total={items.length}
              programMode={programMode}
              editable={editable}
              fieldClass={fieldClass}
              onUpdate={onUpdate}
              onMove={onMove}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}

      {children}
    </section>
  );
}
