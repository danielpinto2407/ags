import { describe, expect, it } from 'vitest';
import { formatEquipmentLabel, toEquipmentLabelMap, toExerciseEquipmentOptions } from '@/domain/exerciseEquipment';

describe('gym equipment options', () => {
  it('stores the canonical code while showing the gym name', () => {
    const options = toExerciseEquipmentOptions([
      { name: 'Smith del segundo piso', equipmentCode: 'SMITH_MACHINE' },
      { name: 'Mancuernas', equipmentCode: null },
      { name: 'Trineo', equipmentCode: null },
    ]);

    expect(options).toEqual([
      { value: 'SMITH_MACHINE', label: 'Smith del segundo piso' },
      { value: 'DUMBBELLS', label: 'Mancuernas' },
      { value: 'Trineo', label: 'Trineo' },
    ]);
    const labels = toEquipmentLabelMap(options);
    expect(formatEquipmentLabel('SMITH_MACHINE', labels)).toBe('Smith del segundo piso');
    expect(formatEquipmentLabel('LEG_PRESS', labels)).toBe('Prensa de piernas');
    expect(formatEquipmentLabel('Trineo')).toBe('Trineo');
  });
});
