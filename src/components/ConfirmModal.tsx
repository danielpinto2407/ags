import { Check, X } from 'lucide-react';
import AppButton from '@/components/AppButton';
import ModalShell from '@/components/ModalShell';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export default function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  return (
    <ModalShell
      title={title}
      subtitle={message}
      closeLabel={cancelLabel}
      onClose={() => { if (!busy) onClose(); }}
      size="sm"
    >
      <div className="flex justify-end gap-2">
        <AppButton disabled={busy} icon={<X size={14} />} onClick={onClose} size="sm" type="button" variant="ghost">
          {cancelLabel}
        </AppButton>
        <AppButton
          disabled={busy}
          icon={<Check size={14} />}
          onClick={() => void onConfirm()}
          size="sm"
          type="button"
          variant={danger ? 'danger' : 'primary'}
        >
          {busy ? 'Guardando…' : confirmLabel}
        </AppButton>
      </div>
    </ModalShell>
  );
}
