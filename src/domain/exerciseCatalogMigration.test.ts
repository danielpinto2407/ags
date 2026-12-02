import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EXERCISE_FOCUSES, EXERCISE_MOVEMENT_PATTERNS, formatMuscleName } from '@/domain/exerciseDefinition';
import { EXERCISE_EQUIPMENT, exerciseEquipmentLabels } from '@/domain/exerciseEquipment';

interface CatalogRecord {
  catalog_key: string;
  focus: string;
  primary_muscles: string[];
  secondary_muscles: string[];
  equipment: string[];
  movement_pattern: string;
}

const readMigration = (name: string) => readFileSync(resolve(process.cwd(), 'supabase/migrations', name), 'utf8');

function section(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`Missing section ${start}`);
  return source.slice(from, to);
}

function loadFinalCatalog(): CatalogRecord[] {
  const migration = readMigration('070_replace_exercise_catalog.sql');
  const json = migration.match(/\$exercise_catalog\$\s*(\[[\s\S]*?\])\s*\$exercise_catalog\$/);
  if (!json) throw new Error('Catalog JSON not found');
  const records = JSON.parse(json[1]) as CatalogRecord[];

  const equipmentFixes = section(migration, 'insert into catalog_equipment_fix', 'create temporary table catalog_pattern_fix');
  for (const [, key, codes] of equipmentFixes.matchAll(/\('([a-z0-9-]+)', array\[([^\]]+)\]\)/g)) {
    const record = records.find((item) => item.catalog_key === key);
    if (!record) throw new Error(`Equipment fix targets unknown key ${key}`);
    record.equipment = codes.split(',').map((code) => code.trim().replace(/'/g, ''));
  }

  const patternFixes = section(migration, 'insert into catalog_pattern_fix', 'do $$');
  for (const [, key, pattern] of patternFixes.matchAll(/\('([a-z0-9-]+)', '([A-Z_]+)'\)/g)) {
    const record = records.find((item) => item.catalog_key === key);
    if (!record) throw new Error(`Pattern fix targets unknown key ${key}`);
    record.movement_pattern = pattern;
  }
  return records;
}

describe('shared exercise catalog migration', () => {
  const catalog = loadFinalCatalog();

  it('loads 115 unique exercises with values the app understands', () => {
    expect(catalog).toHaveLength(115);
    expect(new Set(catalog.map((item) => item.catalog_key)).size).toBe(115);
    for (const item of catalog) {
      expect(EXERCISE_FOCUSES).toContain(item.focus);
      expect(EXERCISE_MOVEMENT_PATTERNS).toContain(item.movement_pattern);
      expect(['OTHER', 'LOCOMOTION']).not.toContain(item.movement_pattern);
      for (const code of item.equipment) {
        expect(EXERCISE_EQUIPMENT).toContain(code);
        expect(['OTHER', 'MACHINE']).not.toContain(code);
      }
    }
  });

  it('labels every catalog muscle in Spanish', () => {
    const muscles = new Set(catalog.flatMap((item) => [...item.primary_muscles, ...item.secondary_muscles]));
    const unlabeled = [...muscles].filter((muscle) => formatMuscleName(muscle) === muscle);
    expect(unlabeled).toEqual([]);
  });

  it('keeps equipment codes and labels identical to the database catalog', () => {
    const migration = section(readMigration('069_equipment_catalog_codes.sql'), 'insert into public.equipment_catalog', 'alter table public.equipment_catalog');
    const rows = [...migration.matchAll(/\('([A-Z_]+)', '([^']+)', (\d+)\)/g)]
      .sort((left, right) => Number(left[3]) - Number(right[3]))
      .map(([, code, label]) => [code, label]);
    expect(rows.map(([code]) => code)).toEqual([...EXERCISE_EQUIPMENT]);
    expect(Object.fromEntries(rows)).toEqual(exerciseEquipmentLabels);
  });
});
