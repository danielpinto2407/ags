import { describe, expect, it } from 'vitest';
import { filterSelectOptions } from '@/components/selectModalSearch';

const options = [
  { value: 'a', label: 'Hip thrust', description: 'Catálogo general · Glúteos' },
  { value: 'b', label: 'Sentadilla búlgara', description: 'Catálogo general · Cuádriceps, Glúteos' },
  { value: 'c', label: 'Press de pecho', description: 'Mi gimnasio · Pecho' },
];

describe('filterSelectOptions', () => {
  it('returns every option for an empty query', () => {
    expect(filterSelectOptions(options, '  ')).toBe(options);
  });

  it('ignores accents and case in the label and description', () => {
    expect(filterSelectOptions(options, 'GLUTEOS').map(({ value }) => value)).toEqual(['a', 'b']);
    expect(filterSelectOptions(options, 'bulgara').map(({ value }) => value)).toEqual(['b']);
  });

  it('requires every term to match', () => {
    expect(filterSelectOptions(options, 'sentadilla gluteos').map(({ value }) => value)).toEqual(['b']);
    expect(filterSelectOptions(options, 'sentadilla pecho')).toEqual([]);
  });
});
