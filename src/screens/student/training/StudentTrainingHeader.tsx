import { ArrowLeft } from 'lucide-react';
import ExecutionProgressBar from '@/components/ExecutionProgressBar';
import StudentWhatsappContact from '@/components/StudentWhatsappContact';
import { formatLocalDate } from '@/domain/localDate';
import { formatExecutionCounts, type ProgressUnit, type RoutineExecutionStatus } from '@/domain/workoutExecution';

interface TrainingExecutionSummary {
  status: RoutineExecutionStatus;
  progressPercent: number;
  progressUnit: ProgressUnit;
  completedSets: number;
  prescribedSets: number;
  completedExercises: number;
  prescribedExercises: number;
}

interface StudentTrainingHeaderProps {
  programMode: 'SINGLE_DAY' | 'CYCLE';
  assignmentTitle: string;
  dayTitle: string;
  executionDate: string;
  execution: TrainingExecutionSummary | null;
  readOnlyMessage: string | null;
  onBack: () => void;
}

export default function StudentTrainingHeader({
  programMode,
  assignmentTitle,
  dayTitle,
  executionDate,
  execution,
  readOnlyMessage,
  onBack,
}: StudentTrainingHeaderProps) {
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 pb-2" style={{ backgroundColor: 'var(--tenant-background)' }}>
        <button
          aria-label="Volver a entrenar"
          className="flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400"
          onClick={onBack}
          type="button"
        >
          <ArrowLeft aria-hidden="true" size={18} /> Entrenar
        </button>
        <StudentWhatsappContact />
      </div>

      <header className="space-y-1 border-b border-zinc-800 pb-3">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-400">
          {programMode === 'CYCLE' ? `${dayTitle} · ${assignmentTitle}` : 'Entrenamiento asignado'}
        </p>
        <h1 className="font-display text-xl font-bold text-white">
          {programMode === 'CYCLE' ? dayTitle : assignmentTitle}
        </h1>
        <time className="text-xs text-zinc-400" dateTime={executionDate}>{formatLocalDate(executionDate)}</time>
      </header>

      {execution && (
        <section aria-live="polite" className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                {execution.status === 'COMPLETED' ? 'Entrenamiento completado' : execution.status === 'CLOSED_INCOMPLETE' ? 'Entrenamiento finalizado' : 'Tu avance'}
              </p>
              <p className="mt-1 text-lg font-bold text-white">{Math.round(execution.progressPercent)}%</p>
            </div>
            <span className="text-xs text-zinc-400">{formatExecutionCounts(execution)}</span>
          </div>
          <ExecutionProgressBar className="mt-3 h-2 rounded-full bg-zinc-800" percent={execution.progressPercent} unit={execution.progressUnit} />
        </section>
      )}

      {readOnlyMessage && <p className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-300">{readOnlyMessage}</p>}
    </>
  );
}
