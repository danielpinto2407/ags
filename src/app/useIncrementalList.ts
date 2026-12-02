import { useState } from 'react';

export const DEFAULT_LIST_PAGE_SIZE = 20;

// resetKey: any change (filters, source tab) returns the list to its first page.
export function useIncrementalList<T>(items: T[], resetKey: string, pageSize = DEFAULT_LIST_PAGE_SIZE) {
  const [expanded, setExpanded] = useState({ key: resetKey, count: pageSize });
  const count = expanded.key === resetKey ? expanded.count : pageSize;
  const visible = items.slice(0, count);

  return {
    visible,
    total: items.length,
    hasMore: items.length > visible.length,
    showMore: () => setExpanded({ key: resetKey, count: count + pageSize }),
  };
}
