import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import ModalShell from '@/components/ModalShell';
import AppButton from '@/components/AppButton';
import FeedbackMessage from '@/components/FeedbackMessage';
import ExerciseDefinitionFields from '@/components/exercise-library/ExerciseDefinitionFields';
import { toExerciseDefinitionInput } from '@/domain/exerciseDefinition';
import type {
  ExerciseDefinition,
  ExerciseDefinitionInput,
} from '@/domain/exerciseDefinition';
import { canonicalEquipmentOptions, formatEquipmentLabel } from '@/domain/exerciseEquipment';
import type { ExerciseEquipment, ExerciseEquipmentOption } from '@/domain/exerciseEquipment';

interface CreateExerciseModalProps {
  onClose: () => void;
  onSave: (exercise: ExerciseDefinitionInput) => Promise<void>;
  exercise?: ExerciseDefinition;
  equipmentOptions?: ExerciseEquipmentOption[];
}

const DEFAULT_EXERCISE: ExerciseDefinitionInput = {
  name: '',
  focus: 'GLUTES',
  primaryMuscles: [],
  secondaryMuscles: [],
  equipment: [],
  movementPattern: 'HIP_THRUST',
  difficulty: 'INTERMEDIATE',
  instructions: '',
  tips: '',
  videoUrl: null,
};

export default function CreateExerciseModal({ onClose, onSave, exercise, equipmentOptions }: CreateExerciseModalProps) {
  const gymOptions = equipmentOptions && equipmentOptions.length > 0 ? equipmentOptions : canonicalEquipmentOptions;
  // Equipment the gym archived after this exercise was saved stays visible so it can be unchecked.
  const availableEquipment: ExerciseEquipmentOption[] = [
    ...gymOptions,
    ...(exercise?.equipment ?? [])
      .filter((value) => !gymOptions.some((option) => option.value === value))
      .map((value) => ({ value, label: formatEquipmentLabel(value) })),
  ];
  const [form, setForm] = useState<ExerciseDefinitionInput>(() => (
    exercise ? toExerciseDefinitionInput(exercise) : DEFAULT_EXERCISE
  ));
  const [primaryMuscles, setPrimaryMuscles] = useState(form.primaryMuscles.join(', '));
  const [secondaryMuscles, setSecondaryMuscles] = useState(form.secondaryMuscles.join(', '));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.querySelector<HTMLElement>('input:not([disabled]), select:not([disabled]), textarea:not([disabled])')?.focus();
    return () => previousFocus?.focus();
  }, []);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && !saving) {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };

  const update = <K extends keyof ExerciseDefinitionInput>(key: K, value: ExerciseDefinitionInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const toggleEquipment = (equipment: ExerciseEquipment) => {
    setForm((current) => ({
      ...current,
      equipment: current.equipment.includes(equipment)
        ? current.equipment.filter((item) => item !== equipment)
        : [...current.equipment, equipment],
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const muscles = primaryMuscles.split(',').map((muscle) => muscle.trim()).filter(Boolean);
    const secondary = secondaryMuscles.split(',').map((muscle) => muscle.trim()).filter(Boolean);
    const videoUrl = form.videoUrl?.trim() || null;

    if (!form.name.trim() || muscles.length === 0 || !form.instructions.trim() || form.equipment.length === 0) {
      setError('Completa el nombre, músculo principal, equipo e instrucciones.');
      return;
    }
    if (videoUrl) {
      try {
        if (new URL(videoUrl).protocol !== 'https:') throw new Error('invalid protocol');
      } catch {
        setError('El enlace de video debe ser una URL HTTPS válida.');
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        primaryMuscles: muscles,
        secondaryMuscles: secondary,
        instructions: form.instructions.trim(),
        tips: form.tips.trim(),
        videoUrl,
      });
      onClose();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar el ejercicio.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={exercise ? 'Editar ejercicio' : 'Nuevo ejercicio'}
      onClose={onClose}
      closeLabel="Cerrar formulario de ejercicio"
      size="lg"
      form
      contentRef={dialogRef}
      onKeyDown={handleDialogKeyDown}
      onSubmit={(event) => void handleSubmit(event)}
    >
        <ExerciseDefinitionFields
          availableEquipment={availableEquipment}
          form={form}
          primaryMuscles={primaryMuscles}
          secondaryMuscles={secondaryMuscles}
          onPrimaryMusclesChange={setPrimaryMuscles}
          onSecondaryMusclesChange={setSecondaryMuscles}
          onToggleEquipment={toggleEquipment}
          onUpdate={update}
        />

        {error && <FeedbackMessage className="mb-4" kind="error" message={error} />}

        {/* Actions */}
        <div className="flex gap-3">
          <AppButton
            variant="secondary"
            onClick={onClose}
            disabled={saving}
            type="button"
            className="flex-1"
          >
            Cancelar
          </AppButton>
          <AppButton variant="primary" className="flex-1" disabled={saving} icon={<Check size={16} />} type="submit">
            {saving ? 'Guardando…' : exercise ? 'Guardar cambios' : 'Crear ejercicio'}
          </AppButton>
        </div>
    </ModalShell>
  );
}
