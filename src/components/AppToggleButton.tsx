import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type AppToggleButtonAppearance = 'segment' | 'chip';
export type AppToggleButtonSize = 'sm' | 'md';

interface AppToggleButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-pressed'> {
  selected: boolean;
  appearance?: AppToggleButtonAppearance;
  size?: AppToggleButtonSize;
  icon?: ReactNode;
  children: ReactNode;
}

const sizeClasses: Record<AppToggleButtonSize, string> = {
  sm: 'min-h-9 px-2 text-xs',
  md: 'min-h-10 px-3 text-xs',
};

export default function AppToggleButton({
  selected,
  appearance = 'segment',
  size = 'md',
  icon,
  children,
  className = '',
  type = 'button',
  ...buttonProps
}: AppToggleButtonProps) {
  return (
    <button
      aria-pressed={selected}
      className={`app-toggle-button app-toggle-button-${appearance} ${sizeClasses[size]} ${className}`.replace(/\s+/g, ' ').trim()}
      type={type}
      {...buttonProps}
    >
      {icon}
      {children}
    </button>
  );
}
