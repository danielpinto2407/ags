import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { getAppButtonClassName, type AppButtonSize, type AppButtonVariant } from '@/components/appButtonStyles';

interface AppButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  icon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  children: ReactNode;
}

const AppButton = forwardRef<HTMLButtonElement, AppButtonProps>(function AppButton({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  loading = false,
  children,
  className = '',
  disabled,
  ...buttonProps
}, ref) {
  return (
    <button
      aria-busy={loading || undefined}
      className={getAppButtonClassName({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      ref={ref}
      {...buttonProps}
    >
      {loading ? <LoaderCircle aria-hidden="true" className="animate-spin" size={size === 'sm' ? 14 : 16} /> : icon}
      {children}
    </button>
  );
});

export default AppButton;

