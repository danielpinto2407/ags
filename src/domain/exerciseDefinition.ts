import type { ExerciseEquipment } from '@/domain/exerciseEquipment';

export const EXERCISE_FOCUSES = ['GLUTES', 'LOWER_BODY', 'UPPER_BODY', 'CORE', 'FULL_BODY'] as const;
export type ExerciseFocus = (typeof EXERCISE_FOCUSES)[number];

export const EXERCISE_MOVEMENT_PATTERNS = [
  'SQUAT',
  'HINGE',
  'HIP_THRUST',
  'LUNGE',
  'ABDUCTION',
  'HORIZONTAL_PUSH',
  'HORIZONTAL_PULL',
  'VERTICAL_PUSH',
  'VERTICAL_PULL',
  'CORE_STABILITY',
  'CARRY',
  'LOCOMOTION',
  'KNEE_EXTENSION',
  'KNEE_FLEXION',
  'ADDUCTION',
  'PLANTAR_FLEXION',
  'ELBOW_FLEXION',
  'ELBOW_EXTENSION',
  'SHOULDER_EXTENSION',
  'OTHER',
] as const;
export type ExerciseMovementPattern = (typeof EXERCISE_MOVEMENT_PATTERNS)[number];

export const EXERCISE_DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
export type ExerciseDefinitionDifficulty = (typeof EXERCISE_DIFFICULTIES)[number];

export interface ExerciseDefinition {
  id: string;
  name: string;
  focus: ExerciseFocus;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: ExerciseEquipment[];
  movementPattern: ExerciseMovementPattern;
  difficulty: ExerciseDefinitionDifficulty;
  instructions: string;
  tips: string;
  videoUrl: string | null;
  sourceCatalogExerciseId: string | null;
  createdAt: string;
  archivedAt: string | null;
}

export interface ExerciseDefinitionInput {
  name: string;
  focus: ExerciseFocus;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: ExerciseEquipment[];
  movementPattern: ExerciseMovementPattern;
  difficulty: ExerciseDefinitionDifficulty;
  instructions: string;
  tips: string;
  videoUrl: string | null;
}

const isOneOf = <T extends readonly string[]>(value: unknown, options: T): value is T[number] => (
  typeof value === 'string' && options.some((option) => option === value)
);

const isStringArray = (value: unknown): value is string[] => (
  Array.isArray(value) && value.every((item) => typeof item === 'string')
);

export function toExerciseDefinition(value: unknown): ExerciseDefinition {
  if (!value || typeof value !== 'object') {
    throw new Error('El ejercicio recibido no es válido.');
  }

  const row = value as Record<string, unknown>;
  const id = row.id;
  const name = row.name;
  const focus = row.focus;
  const primaryMuscles = row.primary_muscles;
  const secondaryMuscles = row.secondary_muscles;
  const equipment = row.equipment;
  const movementPattern = row.movement_pattern;
  const difficulty = row.difficulty;
  const instructions = row.instructions;
  const tips = row.tips;
  const videoUrl = row.video_url;
  const sourceCatalogExerciseId = row.source_catalog_exercise_id ?? null;
  const createdAt = row.created_at;
  const archivedAt = row.archived_at ?? null;

  if (
    typeof id !== 'string'
    || typeof name !== 'string'
    || !isOneOf(focus, EXERCISE_FOCUSES)
    || !isStringArray(primaryMuscles)
    || !isStringArray(secondaryMuscles)
    || !isStringArray(equipment)
    || !isOneOf(movementPattern, EXERCISE_MOVEMENT_PATTERNS)
    || !isOneOf(difficulty, EXERCISE_DIFFICULTIES)
    || typeof instructions !== 'string'
    || typeof tips !== 'string'
    || (videoUrl !== null && typeof videoUrl !== 'string')
    || (sourceCatalogExerciseId !== null && typeof sourceCatalogExerciseId !== 'string')
    || typeof createdAt !== 'string'
    || (archivedAt !== null && typeof archivedAt !== 'string')
  ) {
    throw new Error('El ejercicio recibido no es válido.');
  }

  return {
    id,
    name,
    focus,
    primaryMuscles,
    secondaryMuscles,
    equipment,
    movementPattern,
    difficulty,
    instructions,
    tips,
    videoUrl,
    sourceCatalogExerciseId,
    createdAt,
    archivedAt,
  };
}

export function toExerciseDefinitionInput(value: ExerciseDefinition): ExerciseDefinitionInput {
  return {
    name: value.name,
    focus: value.focus,
    primaryMuscles: [...value.primaryMuscles],
    secondaryMuscles: [...value.secondaryMuscles],
    equipment: [...value.equipment],
    movementPattern: value.movementPattern,
    difficulty: value.difficulty,
    instructions: value.instructions,
    tips: value.tips,
    videoUrl: value.videoUrl,
  };
}

export const exerciseFocusLabels: Record<ExerciseFocus, string> = {
  GLUTES: 'Glúteos',
  LOWER_BODY: 'Tren inferior',
  UPPER_BODY: 'Tren superior',
  CORE: 'Core',
  FULL_BODY: 'Cuerpo completo',
};

export const exerciseMovementLabels: Record<ExerciseMovementPattern, string> = {
  SQUAT: 'Sentadilla',
  HINGE: 'Bisagra de cadera',
  HIP_THRUST: 'Extensión de cadera',
  LUNGE: 'Zancada',
  ABDUCTION: 'Abducción',
  HORIZONTAL_PUSH: 'Empuje horizontal',
  HORIZONTAL_PULL: 'Tracción horizontal',
  VERTICAL_PUSH: 'Empuje vertical',
  VERTICAL_PULL: 'Tracción vertical',
  CORE_STABILITY: 'Estabilidad del core',
  CARRY: 'Transporte',
  LOCOMOTION: 'Locomoción',
  KNEE_EXTENSION: 'Extensión de rodilla',
  KNEE_FLEXION: 'Flexión de rodilla',
  ADDUCTION: 'Aducción',
  PLANTAR_FLEXION: 'Elevación de talones',
  ELBOW_FLEXION: 'Flexión de codo',
  ELBOW_EXTENSION: 'Extensión de codo',
  SHOULDER_EXTENSION: 'Extensión de hombro',
  OTHER: 'Otro patrón',
};

export const exerciseDifficultyLabels: Record<ExerciseDefinitionDifficulty, string> = {
  BEGINNER: 'Principiante',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
};

const muscleLabels: Record<string, string> = {
  'adductor magnus': 'Aductor mayor',
  'anterior deltoid': 'Deltoides anterior',
  deltoid: 'Deltoides',
  biceps: 'Bíceps',
  brachialis: 'Braquial',
  brachioradialis: 'Braquiorradial',
  calves: 'Pantorrillas',
  core: 'Core',
  'erector spinae': 'Erectores espinales',
  forearms: 'Antebrazos',
  gastrocnemius: 'Gastrocnemio',
  'gluteus maximus': 'Glúteo mayor',
  'gluteus medius': 'Glúteo medio',
  'gluteus minimus': 'Glúteo menor',
  gracilis: 'Grácil',
  hamstrings: 'Isquiotibiales',
  'hip adductors': 'Aductores de cadera',
  'hip flexors': 'Flexores de cadera',
  infraspinatus: 'Infraespinoso',
  'lateral deltoid': 'Deltoides lateral',
  'latissimus dorsi': 'Dorsal ancho',
  'lower trapezius': 'Trapecio inferior',
  obliques: 'Oblicuos',
  'pectoralis major': 'Pectoral mayor',
  pectineus: 'Pectíneo',
  'posterior deltoid': 'Deltoides posterior',
  quadriceps: 'Cuádriceps',
  rhomboids: 'Romboides',
  'serratus anterior': 'Serrato anterior',
  soleus: 'Sóleo',
  'middle trapezius': 'Trapecio medio',
  'tensor fasciae latae': 'Tensor de la fascia lata',
  'teres major': 'Redondo mayor',
  'teres minor': 'Redondo menor',
  'upper back': 'Espalda alta',
  'upper trapezius': 'Trapecio superior',
  triceps: 'Tríceps',
};

export function formatMuscleName(muscle: string): string {
  return muscleLabels[muscle.toLocaleLowerCase()] ?? muscle;
}