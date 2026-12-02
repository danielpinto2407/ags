import { LoaderCircle, Save, Send } from 'lucide-react';

interface RoutineProgramActionsProps {
  canPublish: boolean;
  disabled: boolean;
  onSave: (publishAfterSave: boolean) => void;
  saving: boolean;
}

export default function RoutineProgramActions({ canPublish, disabled, onSave, saving }: RoutineProgramActionsProps) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <button
        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-50"
        disabled={saving || disabled}
        onClick={() => onSave(false)}
        type="button"
      >
        {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
        Guardar borrador
      </button>
      <button
        className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-bold text-white hover:bg-brand-action-hover disabled:cursor-wait disabled:opacity-50"
        disabled={saving || disabled || !canPublish}
        onClick={() => onSave(true)}
        type="button"
      >
        {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}
        Guardar y publicar
      </button>
    </div>
  );
}
