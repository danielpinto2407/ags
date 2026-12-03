import { formatProgressAriaLabel, type ProgressUnit } from '@/domain/workoutExecution';

interface ExecutionProgressBarProps {
  percent: number;
  unit: ProgressUnit;
  className?: string;
}

export default function ExecutionProgressBar({ percent, unit, className = '' }: ExecutionProgressBarProps) {
  return (
    <div
      aria-label={formatProgressAriaLabel(unit, percent)}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(percent)}
      className={`overflow-hidden ${className}`}
      role="progressbar"
    >
      <div className="h-full rounded-[inherit] bg-brand-500 transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}
