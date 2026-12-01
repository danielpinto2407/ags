import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import LoadingState from '@/components/LoadingState';
import { routineAssignmentRepository } from '@/data/routineAssignmentRepository';
import type { CoachMember } from '@/domain/coachMember';
import CoachWorkoutHistoryEntrySummary from '@/screens/coach/workout-history/CoachWorkoutHistoryEntrySummary';
import CoachWorkoutHistoryDetail from '@/screens/coach/workout-history/CoachWorkoutHistoryDetail';
import type {
  CoachRoutineExecutionReview,
  CoachRoutineExecutionSummary,
} from '@/domain/workoutExecution';

interface CoachStudentWorkoutHistoryProps {
  coachId: string;
  tenantId: string | null;
  member: CoachMember;
}

type HistoryState =
  | { status: 'loading'; entries: CoachRoutineExecutionSummary[] }
  | { status: 'error'; entries: CoachRoutineExecutionSummary[]; message: string }
  | { status: 'loaded'; entries: CoachRoutineExecutionSummary[] };

type ReviewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; review: CoachRoutineExecutionReview };

export default function CoachStudentWorkoutHistory({ coachId, tenantId, member }: CoachStudentWorkoutHistoryProps) {
  const [historyState, setHistoryState] = useState<HistoryState>({ status: 'loading', entries: [] });
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedExecutionId, setSelectedExecutionId] = useState<string | null>(null);
  const [reviewState, setReviewState] = useState<ReviewState>({ status: 'idle' });
  const [reviewReloadKey, setReviewReloadKey] = useState(0);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentSending, setCommentSending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setHistoryState((current) => ({ status: 'loading', entries: current.entries }));

    if (!tenantId || member.status !== 'ACTIVE') {
      setHistoryState({ status: 'loaded', entries: [] });
      setSelectedExecutionId(null);
      setReviewState({ status: 'idle' });
      return () => { cancelled = true; };
    }

    routineAssignmentRepository.listCoachStudentExecutionHistory(member.id, tenantId, coachId)
      .then((entries) => {
        if (!cancelled) setHistoryState({ status: 'loaded', entries });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setHistoryState({
            status: 'error',
            entries: [],
            message: error instanceof Error ? error.message : 'No se pudo cargar el historial de entrenamientos.',
          });
        }
      });

    return () => { cancelled = true; };
  }, [coachId, member.id, member.status, reloadKey, tenantId]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedExecutionId || !tenantId || member.status !== 'ACTIVE') {
      setReviewState({ status: 'idle' });
      return () => { cancelled = true; };
    }

    setReviewState({ status: 'loading' });
    routineAssignmentRepository.getCoachStudentExecutionReview(
      member.id,
      tenantId,
      coachId,
      selectedExecutionId
    )
      .then((review) => {
        if (cancelled) return;
        if (!review) {
          setReviewState({ status: 'error', message: 'Este entrenamiento ya no está disponible.' });
          return;
        }
        setReviewState({ status: 'loaded', review });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setReviewState({
            status: 'error',
            message: error instanceof Error ? error.message : 'No se pudo cargar el detalle del entrenamiento.',
          });
        }
      });

    return () => { cancelled = true; };
  }, [coachId, member.id, member.status, reviewReloadKey, selectedExecutionId, tenantId]);

  const toggleExecution = (executionId: string) => {
    setSelectedExecutionId((current) => current === executionId ? null : executionId);
    setCommentDraft('');
    setCommentError(null);
  };

  const sendComment = async (executionId: string) => {
    if (!tenantId) return;
    setCommentSending(true);
    setCommentError(null);
    try {
      const comment = await routineAssignmentRepository.createWorkoutComment(executionId, tenantId, commentDraft);
      setReviewState((current) => current.status === 'loaded'
        ? { ...current, review: { ...current.review, comments: [...current.review.comments, comment] } }
        : current);
      setCommentDraft('');
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : 'No se pudo publicar el comentario.');
    } finally {
      setCommentSending(false);
    }
  };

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
            onClick={() => setReloadKey((key) => key + 1)}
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
                        onRetry={() => setReviewReloadKey((key) => key + 1)}
                        onCommentDraftChange={setCommentDraft}
                        onCommentSend={() => sendComment(entry.id)}
                      />
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
