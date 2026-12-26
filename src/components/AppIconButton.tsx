import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type AppIconButtonVariant = 'ghost' | 'outline' | 'soft' | 'solid';
export type AppIconButtonTone = 'neutral' | 'brand' | 'danger';
export type AppIconButtonSize = 'sm' | 'md' | 'lg';

interface AppIconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  label: string;
  children: ReactNode;
  variant?: AppIconButtonVariant;
  tone?: AppIconButtonTone;
  size?: AppIconButtonSize;
  round?: boolean;
}

const sizeClasses: Record<AppIconButtonSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

export default function AppIconButton({
  label,
  children,
  variant = 'ghost',
  tone = 'neutral',
  size = 'md',
  round = false,
  className = '',
  title,
  type = 'button',
  ...buttonProps
}: AppIconButtonProps) {
  const shape = round ? 'rounded-full' : 'rounded-lg';

  return (
    <button
      aria-label={label}
      className={`app-icon-button app-icon-button-${variant} app-icon-button-${tone} ${sizeClasses[size]} ${shape} ${className}`.replace(/\s+/g, ' ').trim()}
      title={title ?? label}
      type={type}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
