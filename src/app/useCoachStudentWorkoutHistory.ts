import { useEffect, useState } from 'react';
import { routineAssignmentRepository } from '@/data/routineAssignmentRepository';
import type {
  CoachRoutineExecutionReview,
  CoachRoutineExecutionSummary,
} from '@/domain/workoutExecution';

export type CoachHistoryState =
  | { status: 'loading'; entries: CoachRoutineExecutionSummary[] }
  | { status: 'error'; entries: CoachRoutineExecutionSummary[]; message: string }
  | { status: 'loaded'; entries: CoachRoutineExecutionSummary[] };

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
  const [historyState, setHistoryState] = useState<CoachHistoryState>({ status: 'loading', entries: [] });
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedExecutionId, setSelectedExecutionId] = useState<string | null>(null);
  const [reviewState, setReviewState] = useState<CoachReviewState>({ status: 'idle' });
  const [reviewReloadKey, setReviewReloadKey] = useState(0);
  const [commentDraft, setCommentDraft] = useState('');
  const [commentSending, setCommentSending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setHistoryState((current) => ({ status: 'loading', entries: current.entries }));

    if (!tenantId || !memberActive) {
      setHistoryState({ status: 'loaded', entries: [] });
      setSelectedExecutionId(null);
      setReviewState({ status: 'idle' });
      return () => { cancelled = true; };
    }

    routineAssignmentRepository.listCoachStudentExecutionHistory(memberId, tenantId, coachId)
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
  }, [coachId, memberId, memberActive, reloadKey, tenantId]);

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
    historyState,
    reloadHistory: () => setReloadKey((key) => key + 1),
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
