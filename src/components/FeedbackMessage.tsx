import { RefreshCw } from 'lucide-react';

interface FeedbackMessageProps {
  kind: 'error' | 'success' | 'warning' | 'info';
  message: string;
  className?: string;
  onRetry?: () => void;
}

const styles = {
  error: 'border-rose-900/60 bg-rose-950/20 text-rose-300',
  success: 'border-emerald-900/50 bg-emerald-950/20 text-emerald-300',
  warning: 'border-amber-900/50 bg-amber-950/20 text-amber-300',
  info: 'border-brand-800/60 bg-brand-950/30 text-brand-200',
};

// Text colors must stay within the classes remapped by the tenant theme in index.css.
const retryStyles = {
  error: 'border-rose-900/60 text-rose-200',
  success: 'border-emerald-900/50 text-emerald-300',
  warning: 'border-amber-900/50 text-amber-200',
  info: 'border-brand-800/60 text-brand-200',
};

export default function FeedbackMessage({ kind, message, className = '', onRetry }: FeedbackMessageProps) {
  const role = kind === 'error' ? 'alert' : 'status';
  const baseClass = `rounded-xl border p-3 text-xs leading-relaxed ${styles[kind]} ${className}`;

  if (!onRetry) {
    return <p className={baseClass} role={role}>{message}</p>;
  }

  return (
    <div className={`flex items-center justify-between gap-3 ${baseClass}`} role={role}>
      <p className="min-w-0 flex-1">{message}</p>
      <button
        className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400 ${retryStyles[kind]}`}
        onClick={onRetry}
        type="button"
      >
        <RefreshCw aria-hidden="true" size={13} />
        Reintentar
      </button>
    </div>
  );
}
