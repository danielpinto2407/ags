import { Save, Send } from 'lucide-react';
import AppButton from '@/components/AppButton';

interface RoutineProgramActionsProps {
  canPublish: boolean;
  disabled: boolean;
  onSave: (publishAfterSave: boolean) => void;
  saving: boolean;
}

export default function RoutineProgramActions({ canPublish, disabled, onSave, saving }: RoutineProgramActionsProps) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <AppButton disabled={disabled} icon={<Save size={16} />} loading={saving} onClick={() => onSave(false)} size="lg" type="button" variant="secondary">
        Guardar borrador
      </AppButton>
      <AppButton disabled={disabled || !canPublish} icon={<Send size={16} />} loading={saving} onClick={() => onSave(true)} size="lg" type="button">
        Guardar y publicar
      </AppButton>
    </div>
  );
}
