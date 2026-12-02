import type { ActualExercisePerformance } from '@/domain/workoutExecution';
import { requireRoutineClient } from '@/data/routineAssignmentData';

function executionError(error: { message: string }): Error {
  const messages: Record<string, string> = {
    first_completed_set_required: 'Marca una serie como realizada para comenzar tu entrenamiento.',
    daily_execution_limit: 'Ya registraste un entrenamiento hoy. Podrás iniciar otro mañana.',
    single_day_program_takes_precedence: 'Ya tienes un entrenamiento asignado para este día.',
    cycle_slot_attempts_exhausted: 'Ya completaste las veces disponibles para este día.',
    cycle_iteration_not_ready: 'Este día estará disponible cuando termines los demás entrenamientos de este ciclo.',
    completed_set_cannot_uncheck: 'No puedes desmarcar una serie ya realizada en un entrenamiento cerrado.',
    invalid_actual_performance: 'Revisa las repeticiones, carga y esfuerzo que registraste.',
    completed_set_requires_repetitions: 'Registra las repeticiones realizadas para completar la serie.',
    completed_weighted_set_requires_load: 'Registra la carga utilizada para completar la serie.',
    completed_set_requires_effort: 'Registra el RIR y RPE de cada serie realizada.',
  };
  const message = Object.entries(messages).find(([code]) => error.message.includes(code))?.[1];
  return new Error(message ?? 'No se pudo guardar tu ejecución. Inténtalo nuevamente.');
}

export const workoutPerformanceWriteService = {
  async savePerformance(
    assignmentId: string,
    cycleDayPosition: number,
    performance: ActualExercisePerformance,
    executionId: string | null
  ): Promise<{ executionId: string; status: string; progressPercent: number }> {
    const { data, error } = await requireRoutineClient().rpc('save_routine_exercise_performance_v2', {
      p_assignment_id: assignmentId,
      p_cycle_day_position: cycleDayPosition,
      p_routine_item_id: performance.routineItemId,
      p_execution_id: executionId,
      p_sets: performance.sets,
    });

    if (error) throw executionError(error);
    if (!data || typeof data !== 'object') throw new Error('El servidor no confirmó el registro.');
    const result = data as Record<string, unknown>;
    if (typeof result.executionId !== 'string' || typeof result.status !== 'string' || typeof result.progressPercent !== 'number') {
      throw new Error('La respuesta del registro de entrenamiento no es válida.');
    }
    return {
      executionId: result.executionId,
      status: result.status,
      progressPercent: result.progressPercent,
    };
  },
};
