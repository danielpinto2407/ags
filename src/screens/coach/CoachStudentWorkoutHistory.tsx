import { RefreshCw } from 'lucide-react';
import LoadingState from '@/components/LoadingState';
import LoadMoreFooter from '@/components/LoadMoreFooter';
import { useCoachStudentWorkoutHistory } from '@/app/useCoachStudentWorkoutHistory';
import type { CoachMember } from '@/domain/coachMember';
import CoachWorkoutHistoryEntrySummary from '@/screens/coach/workout-history/CoachWorkoutHistoryEntrySummary';
import CoachWorkoutHistoryDetail from '@/screens/coach/workout-history/CoachWorkoutHistoryDetail';

interface CoachStudentWorkoutHistoryProps {
  coachId: string;
  tenantId: string | null;
  member: CoachMember;
}

export default function CoachStudentWorkoutHistory({ coachId, tenantId, member }: CoachStudentWorkoutHistoryProps) {
  const {
    historyState,
    reloadHistory,
    loadMoreHistory,
    loadingMoreHistory,
    loadMoreHistoryError,
    selectedExecutionId,
    toggleExecution,
    reviewState,
    retryReview,
    commentDraft,
    setCommentDraft,
    commentSending,
    commentError,
    sendComment,
  } = useCoachStudentWorkoutHistory({ coachId, tenantId, memberId: member.id, memberActive: member.status === 'ACTIVE' });

  return (
    <section aria-labelledby="student-workout-history-heading" className="space-y-3">
      <div>
        <h3 className="font-display text-base font-bold text-white" id="student-workout-history-heading">Progreso de entrenamientos</h3>
        <p className="mt-1 text-xs text-zinc-400">Consulta sus resultados por rutina y fecha.</p>
      </div>

      {member.status !== 'ACTIVE' ? (
        <p className="rounded-xl border border-dashed border-zinc-800 px-4 py-3 text-sm text-zinc-400">
          El historial no está disponible mientras la cuenta de la alumna esté inactiva.
        </p>
      ) : historyState.status === 'loading' && historyState.entries.length === 0 ? (
        <LoadingState compact message="Cargando entrenamientos…" />
      ) : historyState.status === 'error' ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-900/60 bg-rose-950/20 p-3" role="alert">
          <p className="text-sm text-rose-200">{historyState.message}</p>
          <button
            aria-label="Volver a cargar entrenamientos"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-rose-200 hover:bg-rose-950/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400"
            onClick={reloadHistory}
            type="button"
          >
            <RefreshCw aria-hidden="true" size={16} />
          </button>
        </div>
      ) : historyState.entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 px-4 py-3 text-sm text-zinc-400">
          Aún no hay entrenamientos registrados para esta alumna.
        </p>
      ) : (
        <ol aria-label="Entrenamientos registrados" className="space-y-2">
          {historyState.entries.map((entry) => {
            const isSelected = selectedExecutionId === entry.id;
            return (
              <li key={entry.id}>
                <article className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                  <CoachWorkoutHistoryEntrySummary
                    entry={entry}
                    isSelected={isSelected}
                    onToggle={toggleExecution}
                  />

                  <div className="border-t border-zinc-700 bg-zinc-800 p-3 text-zinc-100" hidden={!isSelected} id={`coach-workout-review-${entry.id}`}>
                    {isSelected && (
                      <CoachWorkoutHistoryDetail
                        status={reviewState.status}
                        message={reviewState.status === 'error' ? reviewState.message : undefined}
                        review={reviewState.status === 'loaded' ? reviewState.review : undefined}
                        executionId={entry.id}
                        commentDraft={commentDraft}
                        commentSending={commentSending}
                        commentError={commentError}
                        onRetry={retryReview}
                        onCommentDraftChange={setCommentDraft}
                        onCommentSend={() => sendComment(entry.id)}
                      />
                    )}
                  </div>
                </article>
              </li>
            );
          })}
          <li>
            <LoadMoreFooter
              error={loadMoreHistoryError}
              hasMore={historyState.hasMore}
              loading={loadingMoreHistory}
              onLoadMore={() => void loadMoreHistory()}
              summary={`Mostrando ${historyState.entries.length} ${historyState.entries.length === 1 ? 'entrenamiento' : 'entrenamientos'}${historyState.hasMore ? '' : ' (todos)'}`}
            />
          </li>
        </ol>
      )}
    </section>
  );
}
