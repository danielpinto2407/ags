import AppInput from '@/components/AppInput';
import AppSelect from '@/components/AppSelect';
import type { TrainingLoadUnit } from '@/domain/trainingCycle';

interface LoadWithUnitFieldProps {
  value: string;
  unit: TrainingLoadUnit;
  onValueChange: (value: string) => void;
  onUnitChange: (unit: TrainingLoadUnit) => void;
  valueAriaLabel: string;
  unitAriaLabel: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

// The unit select is disabled while there is no load because a unit without a value is meaningless.
export default function LoadWithUnitField({
  value,
  unit,
  onValueChange,
  onUnitChange,
  valueAriaLabel,
  unitAriaLabel,
  placeholder,
  disabled = false,
  className = '',
}: LoadWithUnitFieldProps) {
  return (
    <span className={`flex min-w-0 gap-1 ${className}`}>
      <AppInput
        aria-label={valueAriaLabel}
        className="min-w-0 flex-1"
        disabled={disabled}
        min="0"
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
        step="1"
        type="number"
        value={value}
      />
      <span className="flex w-20 shrink-0">
        <AppSelect
          aria-label={unitAriaLabel}
          disabled={disabled || value === ''}
          onChange={(event) => onUnitChange(event.target.value as TrainingLoadUnit)}
          value={unit}
        >
          <option value="kg">kg</option>
          <option value="lbs">lbs</option>
        </AppSelect>
      </span>
    </span>
  );
}
