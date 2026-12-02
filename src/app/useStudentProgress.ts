import { useEffect, useState } from 'react';
import { routineAssignmentRepository } from '@/data/routineAssignmentRepository';
import type { Profile } from '@/domain/profile';
import type { StudentRoutineHistoryEntry, WorkoutComment } from '@/domain/workoutExecution';

export type StudentProgressState =
  | { status: 'loading'; entries: StudentRoutineHistoryEntry[] }
  | { status: 'error'; entries: StudentRoutineHistoryEntry[]; message: string }
  | { status: 'loaded'; entries: StudentRoutineHistoryEntry[] };

export function useStudentProgress(profile: Pick<Profile, 'id' | 'tenant_id'>) {
  const [state, setState] = useState<StudentProgressState>({ status: 'loading', entries: [] });
  const [reloadKey, setReloadKey] = useState(0);
  const [commentsByExecution, setCommentsByExecution] = useState<Record<string, WorkoutComment[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [sendingComments, setSendingComments] = useState<Record<string, boolean>>({});
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});
  const loadedEntries = state.status === 'loaded' ? state.entries : null;

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ status: 'loading', entries: current.entries }));

    if (!profile.tenant_id) {
      setState({ status: 'error', entries: [], message: 'No se encontró el gimnasio de tu cuenta.' });
      return () => { cancelled = true; };
    }

    routineAssignmentRepository.listRecentHistory(profile.id, profile.tenant_id)
      .then((entries) => {
        if (!cancelled) setState({ status: 'loaded', entries });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            entries: [],
            message: error instanceof Error ? error.message : 'No se pudo cargar tu historial.',
          });
        }
      });

    return () => { cancelled = true; };
  }, [profile.id, profile.tenant_id, reloadKey]);

  useEffect(() => {
    if (!loadedEntries || !profile.tenant_id) return;
    let cancelled = false;
    void Promise.all(loadedEntries.map(async (entry) => {
      const comments = await routineAssignmentRepository.listWorkoutComments(entry.id, profile.tenant_id as string);
      return [entry.id, comments] as const;
    }))
      .then((entries) => {
        if (!cancelled) setCommentsByExecution(Object.fromEntries(entries));
      })
      .catch(() => {
        if (!cancelled) setCommentsByExecution({});
      });
    return () => { cancelled = true; };
  }, [loadedEntries, profile.tenant_id]);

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
    reload: () => setReloadKey((key) => key + 1),
    commentsByExecution,
    commentDrafts,
    sendingComments,
    commentErrors,
    setCommentDraft,
    sendComment,
  };
}
