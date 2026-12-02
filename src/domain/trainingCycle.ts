export type TrainingLoadUnit = 'lbs' | 'kg';

export interface CycleExerciseProgression {
  exerciseItemId: string;
  baseRepetitions: number;
  repetitionsIncrement: number;
  baseLoad: number | null;
  loadIncrement: number;
  loadUnit: TrainingLoadUnit | null;
}

export interface CycleExerciseTarget {
  exerciseItemId: string;
  repetitions: number;
  load: number | null;
  loadUnit: TrainingLoadUnit | null;
}

export type CycleSlotAttemptStatus = 'COMPLETED' | 'CLOSED_INCOMPLETE';

export function getCycleIterationCount(additionalCycleRepeats: number): number {
  if (!Number.isSafeInteger(additionalCycleRepeats) || additionalCycleRepeats < 0) {
    throw new Error('Los ciclos adicionales deben ser un número entero igual o mayor que cero.');
  }

  return additionalCycleRepeats + 1;
}

export function getNextCycleSlotAttempt(
  additionalCycleRepeats: number,
  previousAttemptCount: number
): number | null {
  const totalAttempts = getCycleIterationCount(additionalCycleRepeats);
  if (!Number.isSafeInteger(previousAttemptCount) || previousAttemptCount < 0 || previousAttemptCount > totalAttempts) {
    throw new Error('Los intentos previos del día de ciclo están fuera del rango configurado.');
  }

  return previousAttemptCount === totalAttempts ? null : previousAttemptCount + 1;
}

export function getCurrentCycleIteration(terminalAttempts: readonly number[]): number {
  if (terminalAttempts.length === 0) return 1;
  if (terminalAttempts.some((attempts) => !Number.isSafeInteger(attempts) || attempts < 0)) {
    throw new Error('Los resultados de los ciclos deben ser enteros iguales o mayores que cero.');
  }
  return Math.min(...terminalAttempts) + 1;
}

export function isCycleSlotAvailable(
  additionalCycleRepeats: number,
  attemptCount: number,
  terminalAttemptCount: number,
  currentIteration: number
): boolean {
  const maxAttempts = getCycleIterationCount(additionalCycleRepeats);
  if (!Number.isSafeInteger(terminalAttemptCount) || terminalAttemptCount < 0) {
    throw new Error('Los resultados de los ciclos deben ser enteros iguales o mayores que cero.');
  }
  return currentIteration <= maxAttempts
    && terminalAttemptCount < currentIteration
    && getNextCycleSlotAttempt(additionalCycleRepeats, attemptCount) !== null;
}

export function getCompletedCycleSlotRuns(attempts: readonly CycleSlotAttemptStatus[]): number {
  return attempts.filter((status) => status === 'COMPLETED').length;
}

export function calculateCycleExerciseTarget(
  progression: CycleExerciseProgression,
  completedRuns: number
): CycleExerciseTarget {
  if (!progression.exerciseItemId) throw new Error('El ejercicio de la progresión no es válido.');
  if (!Number.isSafeInteger(progression.baseRepetitions) || progression.baseRepetitions < 1) {
    throw new Error('Las repeticiones iniciales deben ser un entero positivo.');
  }
  if (!Number.isSafeInteger(progression.repetitionsIncrement)) {
    throw new Error('El incremento de repeticiones debe ser un número entero.');
  }
  if (!Number.isSafeInteger(progression.loadIncrement)) {
    throw new Error('El incremento de carga debe ser un número entero.');
  }
  if (progression.baseLoad !== null && (!Number.isSafeInteger(progression.baseLoad) || progression.baseLoad < 0)) {
    throw new Error('La carga inicial debe ser un entero igual o mayor que cero.');
  }
  if (progression.baseLoad === null && (progression.loadIncrement !== 0 || progression.loadUnit !== null)) {
    throw new Error('Define una carga inicial antes de configurar su progresión.');
  }
  if (progression.baseLoad !== null && progression.loadUnit !== 'lbs' && progression.loadUnit !== 'kg') {
    throw new Error('La unidad de carga debe ser lbs o kg.');
  }
  if (!Number.isSafeInteger(completedRuns) || completedRuns < 0) {
    throw new Error('Las ejecuciones completadas deben ser un entero igual o mayor que cero.');
  }

  const repetitions = progression.baseRepetitions + progression.repetitionsIncrement * completedRuns;
  const load = progression.baseLoad === null
    ? null
    : progression.baseLoad + progression.loadIncrement * completedRuns;

  if (!Number.isSafeInteger(repetitions) || repetitions < 1) {
    throw new Error('La progresión produce repeticiones fuera del rango válido.');
  }
  if (load !== null && (!Number.isSafeInteger(load) || load < 0)) {
    throw new Error('La progresión produce una carga fuera del rango válido.');
  }

  return {
    exerciseItemId: progression.exerciseItemId,
    repetitions,
    load,
    loadUnit: progression.loadUnit,
  };
}