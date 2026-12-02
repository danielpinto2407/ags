import { ArrowRight, CalendarDays, ChartNoAxesColumnIncreasing, ChevronDown, Send } from 'lucide-react';
import Header from '@/components/Header';
import { useStudentProgress } from '@/app/useStudentProgress';
import { formatLocalDate, formatTimestampDate } from '@/domain/localDate';
import type { Profile } from '@/domain/profile';
import type { Screen } from '@/types';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';
import LoadMoreFooter from '@/components/LoadMoreFooter';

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
                <details className="group mt-4 overflow-hidden rounded-xl border border-brand-800/60 bg-brand-950/20" aria-label="Comentarios del entrenamiento">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-brand-400">
                    <span className="text-xs font-bold text-brand-200">Comentarios ({(commentsByExecution[entry.id] ?? []).length})</span>
                    <ChevronDown aria-hidden="true" className="shrink-0 text-brand-300 transition-transform group-open:rotate-180" size={16} />
                  </summary>
                  <div className="border-t border-brand-800/50 p-3">
                    {(commentsByExecution[entry.id] ?? []).length === 0 ? (
                      <p className="text-xs text-zinc-400">Aún no hay comentarios sobre este entrenamiento.</p>
                    ) : (
                      <ol className="space-y-2">
                        {(commentsByExecution[entry.id] ?? []).map((comment) => (
                          <li className="rounded-lg border border-brand-800/50 bg-brand-950/40 p-3" key={comment.id}>
                            <p className="text-[10px] font-semibold text-brand-200">
                              {comment.authorName} · {formatTimestampDate(comment.createdAt)}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-100">{comment.body}</p>
                          </li>
                        ))}
                      </ol>
                    )}
                    {commentErrors[entry.id] && <p className="mt-2 text-xs text-rose-300" role="alert">{commentErrors[entry.id]}</p>}
                    <div className="mt-3 flex items-end gap-2">
                      <textarea
                        aria-label="Responder comentario"
                        className="min-h-20 flex-1 resize-none rounded-lg border border-brand-800/70 bg-zinc-950 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none"
                        maxLength={2000}
                        onChange={(event) => setCommentDraft(entry.id, event.target.value)}
                        placeholder="Escribe una respuesta"
                        value={commentDrafts[entry.id] ?? ''}
                      />
                      <button
                        aria-label="Enviar comentario"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-500 text-white hover:bg-brand-action-hover disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={sendingComments[entry.id] || !(commentDrafts[entry.id] ?? '').trim()}
                        onClick={() => sendComment(entry.id)}
                        type="button"
                      >
                        <Send aria-hidden="true" size={16} />
                      </button>
                    </div>
                  </div>
                </details>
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
