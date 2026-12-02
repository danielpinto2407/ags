import { useEffect, useState } from 'react';
import { routineAssignmentRepository } from '@/data/routineAssignmentRepository';
import { usePagedHistory } from '@/app/usePagedHistory';
import type { CoachRoutineExecutionReview } from '@/domain/workoutExecution';

export type CoachReviewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; review: CoachRoutineExecutionReview };

interface WorkoutHistoryTarget {
  coachId: string;
  tenantId: string | null;
  memberId: string;
  memberActive: boolean;
}

export function useCoachStudentWorkoutHistory({ coachId, tenantId, memberId, memberActive }: WorkoutHistoryTarget) {
  const history = usePagedHistory(
    tenantId && memberActive
      ? (offset) => routineAssignmentRepository.listCoachStudentExecutionHistory(memberId, tenantId, coachId, offset)
      : null,
    `${coachId}:${memberId}:${tenantId ?? ''}:${memberActive}`,
    'No se pudo cargar el historial de entrenamientos.'
  );
  const [selectedExecutionId, setSelectedExecutionId] = useState<string | null>(null);
  const [reviewState, setReviewState] = useState<CoachReviewState>({ status: 'idle' });
  const [reviewReloadKey, setReviewReloadKey] = useState(0);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentSending, setCommentSending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!selectedExecutionId || !tenantId || !memberActive) {
      setReviewState({ status: 'idle' });
      return () => { cancelled = true; };
    }

    setReviewState({ status: 'loading' });
    routineAssignmentRepository.getCoachStudentExecutionReview(memberId, tenantId, coachId, selectedExecutionId)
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
  }, [coachId, memberId, memberActive, reviewReloadKey, selectedExecutionId, tenantId]);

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

  return {
    historyState: history.state,
    reloadHistory: history.reload,
    loadMoreHistory: history.loadMore,
    loadingMoreHistory: history.loadingMore,
    loadMoreHistoryError: history.loadMoreError,
    selectedExecutionId,
    toggleExecution,
    reviewState,
    retryReview: () => setReviewReloadKey((key) => key + 1),
    commentDraft,
    setCommentDraft,
    commentSending,
    commentError,
    sendComment,
  };
}
