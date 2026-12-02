import { useCallback, useEffect, useRef, useState } from 'react';
import type { HistoryPage } from '@/domain/workoutExecution';

export type PagedHistoryState<T> =
  | { status: 'loading'; entries: T[]; hasMore: boolean }
  | { status: 'error'; entries: T[]; hasMore: boolean; message: string }
  | { status: 'loaded'; entries: T[]; hasMore: boolean };

type FetchPage<T> = (offset: number) => Promise<HistoryPage<T>>;

// fetchPage null means the source is unavailable (resolves to an empty loaded list).
// resetKey must change whenever the source changes so pages from another source are never mixed.
export function usePagedHistory<T>(fetchPage: FetchPage<T> | null, resetKey: string, errorMessage: string) {
  const [state, setState] = useState<PagedHistoryState<T>>({ status: 'loading', entries: [], hasMore: false });
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const fetchRef = useRef(fetchPage);
  const generationRef = useRef(0);

  useEffect(() => {
    fetchRef.current = fetchPage;
  });

  useEffect(() => {
    const generation = ++generationRef.current;
    const fetchFirstPage = fetchRef.current;
    setLoadingMore(false);
    setLoadMoreError(null);

    if (!fetchFirstPage) {
      setState({ status: 'loaded', entries: [], hasMore: false });
      return;
    }

    setState({ status: 'loading', entries: [], hasMore: false });
    fetchFirstPage(0)
      .then((page) => {
        if (generation === generationRef.current) setState({ status: 'loaded', ...page });
      })
      .catch((error: unknown) => {
        if (generation === generationRef.current) {
          setState({ status: 'error', entries: [], hasMore: false, message: error instanceof Error ? error.message : errorMessage });
        }
      });
  }, [errorMessage, reloadKey, resetKey]);

  const loadMore = useCallback(async () => {
    const fetchNextPage = fetchRef.current;
    if (!fetchNextPage || loadingMore || state.status !== 'loaded' || !state.hasMore) return;
    const generation = generationRef.current;
    setLoadingMore(true);
    setLoadMoreError(null);
    try {
      const page = await fetchNextPage(state.entries.length);
      if (generation !== generationRef.current) return;
      setState((current) => current.status === 'loaded'
        ? { status: 'loaded', entries: [...current.entries, ...page.entries], hasMore: page.hasMore }
        : current);
    } catch (error) {
      if (generation === generationRef.current) {
        setLoadMoreError(error instanceof Error ? error.message : errorMessage);
      }
    } finally {
      if (generation === generationRef.current) setLoadingMore(false);
    }
  }, [errorMessage, loadingMore, state]);

  return {
    state,
    loadingMore,
    loadMoreError,
    loadMore,
    reload: () => setReloadKey((key) => key + 1),
  };
}
