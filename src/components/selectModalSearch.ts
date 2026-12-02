interface SearchableOption {
  label: string;
  description?: string;
}

export const SELECT_SEARCH_THRESHOLD = 12;

const normalizeSearchText = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase()
  .trim();

export function filterSelectOptions<Option extends SearchableOption>(options: Option[], query: string): Option[] {
  const terms = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return options;
  return options.filter((option) => {
    const haystack = normalizeSearchText(`${option.label} ${option.description ?? ''}`);
    return terms.every((term) => haystack.includes(term));
  });
}
