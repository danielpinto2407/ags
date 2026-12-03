import { ChevronDown, ChevronRight } from 'lucide-react';
import ExecutionProgressBar from '@/components/ExecutionProgressBar';
import type { CoachRoutineExecutionSummary } from '@/domain/workoutExecution';
import { EXECUTION_STATUS_LABELS, formatProgressCounts } from '@/domain/workoutExecution';
import { formatLocalDate } from '@/domain/localDate';

interface CoachWorkoutHistoryEntrySummaryProps {
  entry: CoachRoutineExecutionSummary;
  isSelected: boolean;
  onToggle: (executionId: string) => void;
}

export default function CoachWorkoutHistoryEntrySummary({ entry, isSelected, onToggle }: CoachWorkoutHistoryEntrySummaryProps) {
  const title = entry.programMode === 'CYCLE' ? entry.cycleDayTitle ?? entry.title : entry.title;
  return (
    <>
      <button
        aria-controls={`coach-workout-review-${entry.id}`}
        aria-expanded={isSelected}
        className={`flex min-h-16 w-full items-center gap-3 p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-brand-400 ${isSelected ? 'border-l-4 border-brand-500 bg-zinc-900 text-white' : 'hover:bg-brand-950/30'}`}
        onClick={() => onToggle(entry.id)}
        type="button"
      >
        {isSelected
          ? <ChevronDown aria-hidden="true" className="shrink-0 text-brand-300" size={17} />
          : <ChevronRight aria-hidden="true" className="shrink-0 text-zinc-400" size={17} />}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-white">{title}</span>
          <span className="mt-0.5 block text-xs text-zinc-400">
            {formatLocalDate(entry.executionDate)}
            {entry.slotAttempt !== null ? ` · Ciclo ${entry.slotAttempt}` : ''}
            {' · '}{EXECUTION_STATUS_LABELS[entry.status]}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm font-bold text-brand-200">{Math.round(entry.progressPercent)}%</span>
          <span className="block text-[10px] text-zinc-300">
            {formatProgressCounts(entry.progressUnit, entry.completedUnits, entry.prescribedUnits)}
          </span>
        </span>
      </button>
      <ExecutionProgressBar
        className={`h-1 w-full ${isSelected ? 'bg-zinc-700' : 'bg-zinc-800'}`}
        percent={entry.progressPercent}
        unit={entry.progressUnit}
      />
    </>
  );
}
