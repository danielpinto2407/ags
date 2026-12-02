import AppButton from '@/components/AppButton';

interface LoadMoreFooterProps {
  summary: string;
  hasMore: boolean;
  loading?: boolean;
  error?: string | null;
  onLoadMore: () => void;
}

export default function LoadMoreFooter({ summary, hasMore, loading = false, error = null, onLoadMore }: LoadMoreFooterProps) {
  return (
    <div className="flex flex-col items-center gap-2 pt-1">
      <p aria-live="polite" className="text-xs text-zinc-400">{summary}</p>
      {error && <p className="text-xs text-rose-300" role="alert">{error}</p>}
      {hasMore && (
        <AppButton disabled={loading} onClick={onLoadMore} type="button" variant="secondary">
          {loading ? 'Cargando…' : error ? 'Reintentar' : 'Cargar más'}
        </AppButton>
      )}
    </div>
  );
}
