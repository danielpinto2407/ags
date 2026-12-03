import LoadingState from '@/components/LoadingState';
import WorkoutCommentsPanel from '@/components/WorkoutCommentsPanel';
import type { CoachRoutineExecutionReview } from '@/domain/workoutExecution';

interface CoachWorkoutHistoryDetailProps {
  status: 'idle' | 'loading' | 'error' | 'loaded';
  message?: string;
  review?: CoachRoutineExecutionReview;
  executionId: string;
  commentDraft: string;
  commentSending: boolean;
  commentError: string | null;
  onRetry: () => void;
  onCommentDraftChange: (value: string) => void;
  onCommentSend: () => void;
}

export default function CoachWorkoutHistoryDetail({
  status,
  message,
  review,
  executionId,
  commentDraft,
  commentSending,
  commentError,
  onRetry,
  onCommentDraftChange,
  onCommentSend,
}: CoachWorkoutHistoryDetailProps) {
  if (status === 'loading') return <LoadingState compact message="Cargando detalle…" />;
  if (status === 'error') {
    return (
      <div className="flex items-center justify-between gap-3 py-2" role="alert">
        <p className="text-sm text-rose-200">{message}</p>
        <button className="min-h-10 shrink-0 rounded-lg border border-rose-900/60 px-3 text-xs font-semibold text-rose-100 hover:bg-rose-950/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400" onClick={onRetry} type="button">Reintentar</button>
      </div>
    );
  }
  if (status !== 'loaded' || !review || review.id !== executionId) return null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_auto] gap-3 px-1 text-[10px] font-semibold uppercase text-zinc-300">
        <span>Programado</span><span>Realizado</span>
      </div>
      {review.exercises.map((exercise) => (
        <article className="rounded-lg border border-zinc-700 bg-zinc-900 p-3" key={exercise.id}>
          <h4 className="text-sm font-semibold text-white">{exercise.position + 1}. {exercise.name}</h4>
          <div className="mt-3 grid grid-cols-[1fr_auto] gap-3 text-xs">
            <div className="min-w-0 text-zinc-200">
              <p>{exercise.prescribedSets} × {exercise.prescribedRepetitions}</p>
              {exercise.prescribedLoad && <p className="mt-1 text-zinc-300">{exercise.prescribedLoad}</p>}
            </div>
            <div className="min-w-0 text-right">
              {exercise.sets.length > 0 ? exercise.sets.map((set) => (
                <p className="mb-1 text-zinc-200" key={set.setNumber}>
                  S{set.setNumber}: {set.completed ? `${set.actualRepetitions ?? '—'} rep.` : 'No realizada'}
                  {set.actualLoad !== null ? ` · ${set.actualLoad} ${set.loadUnit}` : ''}
                  {set.rir !== null ? ` · RIR ${set.rir}` : ''}
                  {set.rpePercent !== null ? ` · RPE ${set.rpePercent}%` : ''}
                </p>
              )) : exercise.legacyRecord ? (
                <p className="text-zinc-200">
                  Registro anterior: {exercise.legacyRecord.completed ? 'Completado' : 'Incompleto'}
                  {exercise.legacyRecord.actualRepetitions !== null ? ` · ${exercise.legacyRecord.actualRepetitions} rep.` : ''}
                  {exercise.legacyRecord.actualLoad !== null ? ` · ${exercise.legacyRecord.actualLoad} ${exercise.legacyRecord.loadUnit}` : ''}
                  {exercise.legacyRecord.rir !== null ? ` · RIR ${exercise.legacyRecord.rir}` : ''}
                  {exercise.legacyRecord.rpePercent !== null ? ` · RPE ${exercise.legacyRecord.rpePercent}%` : ''}
                </p>
              ) : <p className="text-zinc-400">Sin registro</p>}
              {exercise.sets.length > 0 && exercise.legacyRecord
                && (exercise.legacyRecord.rir !== null || exercise.legacyRecord.rpePercent !== null) && (
                  <p className="mt-2 text-[10px] text-zinc-400">
                    Esfuerzo histórico por ejercicio:
                    {exercise.legacyRecord.rir !== null ? ` RIR ${exercise.legacyRecord.rir}` : ''}
                    {exercise.legacyRecord.rpePercent !== null ? ` · RPE ${exercise.legacyRecord.rpePercent}%` : ''}
                  </p>
                )}
            </div>
          </div>
        </article>
      ))}
      <WorkoutCommentsPanel
        comments={review.comments}
        draft={commentDraft}
        error={commentError}
        inputLabel="Comentario para la alumna"
        placeholder="Escribe una observación sobre este entrenamiento"
        sending={commentSending}
        onDraftChange={onCommentDraftChange}
        onSend={onCommentSend}
      />
    </div>
  );
}
