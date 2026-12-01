import { ChevronLeft, ChevronRight, Dumbbell } from 'lucide-react';
import type { RefObject } from 'react';

interface RoutineCycleDay {
  position: number;
  title: string;
  items: unknown[];
}

interface RoutineCycleRailProps {
  title: string;
  editable: boolean;
  fieldClass: string;
  days: RoutineCycleDay[];
  selectedDayPosition: number;
  activeDay: RoutineCycleDay | undefined;
  incompleteCycleDays: RoutineCycleDay[];
  railRef: RefObject<HTMLDivElement>;
  onTitleChange: (value: string) => void;
  onActiveTitleChange: (value: string) => void;
  onSelectedDayChange: (position: number) => void;
  onScroll: (direction: -1 | 1) => void;
}

export default function RoutineCycleRail({
  title,
  editable,
  fieldClass,
  days,
  selectedDayPosition,
  activeDay,
  incompleteCycleDays,
  railRef,
  onTitleChange,
  onActiveTitleChange,
  onSelectedDayChange,
  onScroll,
}: RoutineCycleRailProps) {
  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
        Nombre del ciclo
        <input className={`${fieldClass} mt-1.5`} maxLength={120} value={title} onChange={(event) => onTitleChange(event.target.value)} disabled={!editable} />
      </label>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Selecciona una rutina</span>
        {days.length > 1 && (
          <div className="flex shrink-0 items-center gap-1">
            <button aria-label="Rutinas anteriores" className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400" onClick={() => onScroll(-1)} title="Rutinas anteriores" type="button">
              <ChevronLeft aria-hidden="true" size={16} />
            </button>
            <button aria-label="Rutinas siguientes" className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400" onClick={() => onScroll(1)} title="Rutinas siguientes" type="button">
              <ChevronRight aria-hidden="true" size={16} />
            </button>
          </div>
        )}
      </div>
      <div aria-label="Rutinas del ciclo" className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain scroll-smooth pb-1" ref={railRef} role="group">
        {days.map((day) => (
          <button
            aria-label={`Seleccionar rutina ${day.position}: ${day.title}, ${day.items.length} ${day.items.length === 1 ? 'ejercicio' : 'ejercicios'}`}
            aria-pressed={selectedDayPosition === day.position}
            className={`flex min-h-14 w-36 shrink-0 snap-start items-center gap-2 rounded-xl border p-2 text-left transition-colors ${selectedDayPosition === day.position ? 'border-brand-700 bg-brand-950/30' : 'border-zinc-800 bg-zinc-900 hover:bg-zinc-800/60'}`}
            key={day.position}
            onClick={() => onSelectedDayChange(day.position)}
            type="button"
          >
            <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${selectedDayPosition === day.position ? 'bg-brand-900 text-brand-100' : 'bg-zinc-800 text-zinc-300'}`}>
              <Dumbbell size={14} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-white">{day.title}</span>
              <span className="mt-0.5 block truncate text-[10px] text-zinc-400">{day.items.length} {day.items.length === 1 ? 'ejercicio' : 'ejercicios'}</span>
            </span>
          </button>
        ))}
      </div>
      {incompleteCycleDays.length > 0 && (
        <p className="text-xs text-amber-300" role="status">
          {incompleteCycleDays.length} {incompleteCycleDays.length === 1 ? 'rutina necesita' : 'rutinas necesitan'} ejercicios antes de publicar.
        </p>
      )}
      {activeDay && (
        <label className="block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
          Nombre de la rutina
          <input className={`${fieldClass} mt-1.5`} maxLength={120} value={activeDay.title} onChange={(event) => onActiveTitleChange(event.target.value)} disabled={!editable} />
        </label>
      )}
    </div>
  );
}
