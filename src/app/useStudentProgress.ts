import { useEffect, useState } from 'react';
import { routineAssignmentRepository } from '@/data/routineAssignmentRepository';
import { usePagedHistory } from '@/app/usePagedHistory';
import type { Profile } from '@/domain/profile';
import type { WorkoutComment } from '@/domain/workoutExecution';

export function useStudentProgress(profile: Pick<Profile, 'id' | 'tenant_id'>) {
  const studentId = profile.id;
  const tenantId = profile.tenant_id;
  const history = usePagedHistory(
    tenantId ? (offset) => routineAssignmentRepository.listRecentHistory(studentId, tenantId, offset) : null,
    `${studentId}:${tenantId ?? ''}`,
    'No se pudo cargar tu historial.'
  );
  const state = tenantId
    ? history.state
    : { status: 'error' as const, entries: [], hasMore: false, message: 'No se encontró el gimnasio de tu cuenta.' };
  const [commentsByExecution, setCommentsByExecution] = useState<Record<string, WorkoutComment[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [sendingComments, setSendingComments] = useState<Record<string, boolean>>({});
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});
  const loadedEntries = state.status === 'loaded' ? state.entries : null;

  useEffect(() => {
    if (!loadedEntries || !tenantId) return;
    let cancelled = false;
    const missing = loadedEntries.filter((entry) => !(entry.id in commentsByExecution));
    if (missing.length === 0) return;
    void Promise.all(missing.map(async (entry) => {
      const comments = await routineAssignmentRepository.listWorkoutComments(entry.id, tenantId);
      return [entry.id, comments] as const;
    }))
      .then((entries) => {
        if (!cancelled) setCommentsByExecution((current) => ({ ...current, ...Object.fromEntries(entries) }));
      })
      .catch(() => {
        if (!cancelled) setCommentsByExecution((current) => ({ ...current, ...Object.fromEntries(missing.map((entry) => [entry.id, []])) }));
      });
    return () => { cancelled = true; };
  }, [commentsByExecution, loadedEntries, tenantId]);

  const setCommentDraft = (executionId: string, value: string) => {
    setCommentDrafts((current) => ({ ...current, [executionId]: value }));
  };

  const sendComment = async (executionId: string) => {
    if (!profile.tenant_id) return;
    setSendingComments((current) => ({ ...current, [executionId]: true }));
    setCommentErrors((current) => ({ ...current, [executionId]: '' }));
    try {
      const comment = await routineAssignmentRepository.createWorkoutComment(executionId, profile.tenant_id, commentDrafts[executionId] ?? '');
      setCommentsByExecution((current) => ({
        ...current,
        [executionId]: [...(current[executionId] ?? []), comment],
      }));
      setCommentDraft(executionId, '');
    } catch (error) {
      setCommentErrors((current) => ({
        ...current,
        [executionId]: error instanceof Error ? error.message : 'No se pudo publicar el comentario.',
      }));
    } finally {
      setSendingComments((current) => ({ ...current, [executionId]: false }));
    }
  };

  return {
    state,
    reload: history.reload,
    loadMore: history.loadMore,
    loadingMore: history.loadingMore,
    loadMoreError: history.loadMoreError,
    commentsByExecution,
    commentDrafts,
    sendingComments,
    commentErrors,
    setCommentDraft,
    sendComment,
  };
}
