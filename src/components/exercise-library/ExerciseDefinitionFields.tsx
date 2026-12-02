import AppInput from '@/components/AppInput';
import AppTextarea from '@/components/AppTextarea';
import SelectModalField from '@/components/SelectModalField';
import {
  EXERCISE_DIFFICULTIES,
  EXERCISE_FOCUSES,
  EXERCISE_MOVEMENT_PATTERNS,
  exerciseDifficultyLabels,
  exerciseFocusLabels,
  exerciseMovementLabels,
} from '@/domain/exerciseDefinition';
import type {
  ExerciseDefinitionDifficulty,
  ExerciseDefinitionInput,
  ExerciseFocus,
  ExerciseMovementPattern,
} from '@/domain/exerciseDefinition';
import type { ExerciseEquipment, ExerciseEquipmentOption } from '@/domain/exerciseEquipment';

interface ExerciseDefinitionFieldsProps {
  form: ExerciseDefinitionInput;
  primaryMuscles: string;
  secondaryMuscles: string;
  availableEquipment: ExerciseEquipmentOption[];
  onUpdate: <K extends keyof ExerciseDefinitionInput>(key: K, value: ExerciseDefinitionInput[K]) => void;
  onPrimaryMusclesChange: (value: string) => void;
  onSecondaryMusclesChange: (value: string) => void;
  onToggleEquipment: (equipment: ExerciseEquipment) => void;
}

export default function ExerciseDefinitionFields({
  form,
  primaryMuscles,
  secondaryMuscles,
  availableEquipment,
  onUpdate,
  onPrimaryMusclesChange,
  onSecondaryMusclesChange,
  onToggleEquipment,
}: ExerciseDefinitionFieldsProps) {
  return (
    <>
      <div className="mb-4">
        <label className="text-[11px] uppercase tracking-wide font-semibold mb-1.5 block" style={{ color: 'var(--tenant-muted)' }}>Nombre <span className="text-brand-500">*</span></label>
        <AppInput type="text" maxLength={120} required value={form.name} onChange={(event) => onUpdate('name', event.target.value)} placeholder="Ej: Hip Thrust con Barra" />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>
          Enfoque
          <SelectModalField ariaLabel="Enfoque del ejercicio" className="mt-1.5" modalTitle="Enfoque del ejercicio" onChange={(value) => onUpdate('focus', value as ExerciseFocus)} options={EXERCISE_FOCUSES.map((focus) => ({ value: focus, label: exerciseFocusLabels[focus] }))} value={form.focus} />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>
          Patrón de movimiento
          <SelectModalField ariaLabel="Patrón de movimiento" className="mt-1.5" modalTitle="Patrón de movimiento" onChange={(value) => onUpdate('movementPattern', value as ExerciseMovementPattern)} options={EXERCISE_MOVEMENT_PATTERNS.map((pattern) => ({ value: pattern, label: exerciseMovementLabels[pattern] }))} value={form.movementPattern} />
        </label>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>
          Músculos principales <span className="text-brand-400">*</span>
          <AppInput className="mt-1.5 normal-case" value={primaryMuscles} onChange={(event) => onPrimaryMusclesChange(event.target.value)} placeholder="Glúteo mayor, isquiotibiales" />
          <span className="mt-1 block text-[10px] normal-case" style={{ color: 'var(--tenant-muted)' }}>Separa cada músculo con coma.</span>
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>
          Músculos secundarios
          <AppInput className="mt-1.5 normal-case" value={secondaryMuscles} onChange={(event) => onSecondaryMusclesChange(event.target.value)} placeholder="Core, cuádriceps" />
          <span className="mt-1 block text-[10px] normal-case" style={{ color: 'var(--tenant-muted)' }}>Separa cada músculo con coma.</span>
        </label>
      </div>

      <fieldset className="mb-4">
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>Equipo <span className="text-brand-400">*</span></legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {availableEquipment.map(({ value: equipment, label }) => (
            <label key={equipment} className="flex min-h-10 items-center gap-2 rounded-xl border px-3 text-xs transition-colors" style={form.equipment.includes(equipment)
              ? { borderColor: 'var(--tenant-primary)', backgroundColor: 'var(--tenant-soft-accent)', color: 'var(--tenant-primary)' }
              : { borderColor: 'var(--tenant-border)', backgroundColor: 'var(--tenant-surface)', color: 'var(--tenant-muted)' }}>
              <input checked={form.equipment.includes(equipment)} className="accent-brand-500" onChange={() => onToggleEquipment(equipment)} type="checkbox" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mb-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>Dificultad</p>
        <div className="grid grid-cols-3 gap-2">
          {EXERCISE_DIFFICULTIES.map((difficulty: ExerciseDefinitionDifficulty) => (
            <button key={difficulty} aria-pressed={form.difficulty === difficulty} className="rounded-xl border py-2.5 text-xs font-semibold transition-colors" style={form.difficulty === difficulty
              ? { borderColor: 'var(--tenant-primary)', backgroundColor: 'var(--tenant-soft-accent)', color: 'var(--tenant-primary)' }
              : { borderColor: 'var(--tenant-border)', backgroundColor: 'var(--tenant-surface)', color: 'var(--tenant-muted)' }} onClick={() => onUpdate('difficulty', difficulty)} type="button">
              {exerciseDifficultyLabels[difficulty]}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="text-[11px] uppercase tracking-wide font-semibold mb-1.5 block" style={{ color: 'var(--tenant-muted)' }}>Descripción / Instrucciones</label>
        <AppTextarea required value={form.instructions} onChange={(event) => onUpdate('instructions', event.target.value)} placeholder="Describe cómo se ejecuta el ejercicio paso a paso..." rows={3} className="resize-none" />
      </div>

      <div className="mb-5">
        <label className="text-[11px] uppercase tracking-wide font-semibold mb-1.5 block" style={{ color: 'var(--tenant-muted)' }}>Sugerencias / Puntos a cuidar</label>
        <AppTextarea value={form.tips} onChange={(event) => onUpdate('tips', event.target.value)} placeholder="Ej: No arques la espalda baja. Mantén el core activado..." rows={3} className="resize-none" />
      </div>

      <div className="mb-5">
        <label className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--tenant-muted)' }}>
          Video HTTPS <span className="font-normal normal-case" style={{ color: 'var(--tenant-muted)' }}>(opcional)</span>
          <AppInput className="mt-1.5 normal-case" type="url" value={form.videoUrl ?? ''} onChange={(event) => onUpdate('videoUrl', event.target.value || null)} placeholder="https://..." />
        </label>
      </div>
    </>
  );
}
