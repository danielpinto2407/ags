import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing } from 'lucide-react';
import Header from '@/components/Header';
import { useStudentProgress } from '@/app/useStudentProgress';
import { formatLocalDate } from '@/domain/localDate';
import type { Profile } from '@/domain/profile';
import type { Screen } from '@/types';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import LoadMoreFooter from '@/components/LoadMoreFooter';
import WorkoutCommentsPanel from '@/components/WorkoutCommentsPanel';

interface StudentProgressProps {
  profile: Profile;
  onNavigate: (screen: Screen) => void;
}

const executionStatusLabels = {
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Completada',
  CLOSED_INCOMPLETE: 'Incompleta',
} as const;

export default function StudentProgress({ profile, onNavigate }: StudentProgressProps) {
  const {
    state,
    reload,
    loadMore,
    loadingMore,
    loadMoreError,
    commentsByExecution,
    commentDrafts,
    sendingComments,
    commentErrors,
    setCommentDraft,
    sendComment,
  } = useStudentProgress(profile);

  return (
    <div className="space-y-4">
      <Header title="Mi Progreso" subtitle="Historial de entrenamientos" showBell={false} />

      {state.status === 'loading' && (
        <LoadingState message="Cargando tu historial…" />
      )}

      {state.status === 'error' && (
        <div className="rounded-2xl border border-rose-900/60 bg-rose-950/20 p-4" role="alert">
          <p className="text-sm text-rose-300">{state.message}</p>
          <button className="mt-2 text-xs font-semibold text-rose-200 underline underline-offset-2" onClick={reload} type="button">
            Reintentar
          </button>
        </div>
      )}

      {state.status === 'loaded' && state.entries.length === 0 && (
        <div className="max-w-lg">
          <EmptyState
            icon={ChartNoAxesColumnIncreasing}
            title="Aún no tienes entrenamientos registrados"
            description="Cuando registres tu primer ejercicio, tus entrenamientos aparecerán aquí."
          />
          <button className="mx-auto mt-4 flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-xs font-bold text-white hover:bg-brand-action-hover" onClick={() => onNavigate('routines')} type="button">
            Ir a entrenar <ArrowRight aria-hidden="true" size={14} />
          </button>
        </div>
      )}

      {state.status === 'loaded' && state.entries.length > 0 && (
        <ol aria-label="Sesiones registradas" className="max-w-3xl space-y-2.5">
          {state.entries.map((entry) => (
            <li key={entry.id}>
              <article className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-900/50 bg-brand-950/30 text-brand-300">
                    <CalendarDays aria-hidden="true" size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <time className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500" dateTime={entry.executionDate}>
                      {formatLocalDate(entry.executionDate)}
                    </time>
                    <h2 className="mt-1 text-sm font-bold text-white">{entry.title}</h2>
                    {entry.cycleDayTitle && entry.slotAttempt !== null && <p className="mt-0.5 text-xs text-zinc-400">{entry.cycleDayTitle} · Ciclo {entry.slotAttempt}</p>}
                  </div>
                  <span className="shrink-0 rounded-full border border-zinc-700 px-2 py-1 text-[9px] font-semibold text-zinc-300">
                    {executionStatusLabels[entry.status]}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-zinc-400">
                      {entry.completedUnits} de {entry.prescribedUnits} {entry.progressUnit === 'sets'
                        ? entry.prescribedUnits === 1 ? 'serie' : 'series'
                        : entry.prescribedUnits === 1 ? 'ejercicio' : 'ejercicios'}
                    </span>
                    <span className="font-semibold text-brand-300">{Math.round(entry.progressPercent)}%</span>
                  </div>
                  <div aria-label={`${Math.round(entry.progressPercent)}% completado`} aria-valuemax={100} aria-valuemin={0} aria-valuenow={Math.round(entry.progressPercent)} className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800" role="progressbar">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${entry.progressPercent}%` }} />
                  </div>
                </div>
                <WorkoutCommentsPanel
                  comments={commentsByExecution[entry.id] ?? []}
                  draft={commentDrafts[entry.id] ?? ''}
                  error={commentErrors[entry.id] ?? null}
                  inputLabel="Responder comentario"
                  placeholder="Escribe una respuesta"
                  sending={Boolean(sendingComments[entry.id])}
                  onDraftChange={(value) => setCommentDraft(entry.id, value)}
                  onSend={() => sendComment(entry.id)}
                />
              </article>
            </li>
          ))}
          <li>
            <LoadMoreFooter
              error={loadMoreError}
              hasMore={state.hasMore}
              loading={loadingMore}
              onLoadMore={() => void loadMore()}
              summary={`Mostrando ${state.entries.length} ${state.entries.length === 1 ? 'entrenamiento' : 'entrenamientos'}${state.hasMore ? '' : ' (todos)'}`}
            />
          </li>
        </ol>
      )}
    </div>
  );
}
