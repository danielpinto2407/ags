// Canonical codes mirror public.equipment_catalog (migration 069); keep codes, labels and order in sync.
export const EXERCISE_EQUIPMENT = [
  'DUMBBELLS',
  'BARBELL',
  'MACHINE',
  'CABLE',
  'BANDS',
  'BODYWEIGHT',
  'BENCH',
  'KETTLEBELL',
  'SMITH_MACHINE',
  'STEP_BOX',
  'DIP_BARS',
  'PULL_UP_BAR',
  'LANDMINE',
  'ANKLE_STRAP',
  'LEG_PRESS',
  'HACK_SQUAT',
  'LEG_EXTENSION',
  'LYING_LEG_CURL',
  'SEATED_LEG_CURL',
  'HIP_ADDUCTOR_ABDUCTOR',
  'SEATED_CALF_RAISE',
  'ROMAN_CHAIR',
  'REVERSE_HYPER',
  'OTHER',
] as const;

// Catalog exercises store canonical codes; gym-specific custom equipment is stored by its name.
export type ExerciseEquipment = string;

export const exerciseEquipmentLabels: Record<string, string> = {
  DUMBBELLS: 'Mancuernas',
  BARBELL: 'Barra',
  MACHINE: 'Máquina',
  CABLE: 'Polea',
  BANDS: 'Bandas',
  BODYWEIGHT: 'Peso corporal',
  BENCH: 'Banco',
  KETTLEBELL: 'Kettlebell',
  SMITH_MACHINE: 'Máquina Smith',
  STEP_BOX: 'Cajón o step',
  DIP_BARS: 'Paralelas',
  PULL_UP_BAR: 'Barra de dominadas',
  LANDMINE: 'Landmine',
  ANKLE_STRAP: 'Tobillera',
  LEG_PRESS: 'Prensa de piernas',
  HACK_SQUAT: 'Hack squat',
  LEG_EXTENSION: 'Extensión de cuádriceps',
  LYING_LEG_CURL: 'Curl femoral acostado',
  SEATED_LEG_CURL: 'Curl femoral sentado',
  HIP_ADDUCTOR_ABDUCTOR: 'Aductores y abductores',
  SEATED_CALF_RAISE: 'Pantorrilla sentado',
  ROMAN_CHAIR: 'Banco romano',
  REVERSE_HYPER: 'Hiperextensión inversa',
  OTHER: 'Otro',
};

export interface ExerciseEquipmentOption {
  value: ExerciseEquipment;
  label: string;
}

export interface GymEquipmentOptionRow {
  name: string;
  equipmentCode: string | null;
}

const codeByDefaultLabel = new Map(
  Object.entries(exerciseEquipmentLabels).map(([code, label]) => [label.toLocaleLowerCase(), code])
);

// A gym option keeps its own name as label; its stored value is the canonical code when it has one.
export function toExerciseEquipmentOptions(rows: GymEquipmentOptionRow[]): ExerciseEquipmentOption[] {
  return rows.map((row) => ({
    value: row.equipmentCode ?? codeByDefaultLabel.get(row.name.toLocaleLowerCase()) ?? row.name,
    label: row.name,
  }));
}

export const canonicalEquipmentOptions: ExerciseEquipmentOption[] = EXERCISE_EQUIPMENT.map((code) => ({
  value: code,
  label: exerciseEquipmentLabels[code],
}));

export function toEquipmentLabelMap(options: ExerciseEquipmentOption[]): Record<string, string> {
  return Object.fromEntries(options.map((option) => [option.value, option.label]));
}

export function formatEquipmentLabel(value: string, gymLabels?: Record<string, string>): string {
  return gymLabels?.[value] ?? exerciseEquipmentLabels[value] ?? value;
}
