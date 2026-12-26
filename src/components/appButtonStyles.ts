export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'danger-outline' | 'ghost' | 'add' | 'logout';
export type AppButtonSize = 'sm' | 'md' | 'lg';

const variantClasses: Record<AppButtonVariant, string> = {
  primary: 'app-button app-button-primary',
  secondary: 'app-button app-button-secondary',
  outline: 'app-button app-button-outline',
  danger: 'app-button app-button-danger',
  'danger-outline': 'app-button app-button-danger-outline',
  ghost: 'app-button app-button-ghost',
  add: 'app-button-add',
  logout: 'app-button-logout',
};

const sizeClasses: Record<AppButtonSize, string> = {
  sm: 'min-h-9 px-3 text-xs',
  md: 'min-h-10 px-4 text-sm',
  lg: 'min-h-11 px-4 text-sm',
};

const commandGeometry = 'flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

interface AppButtonClassOptions {
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  fullWidth?: boolean;
  className?: string;
}

// Única fuente de las clases de botón: AppButton y los enlaces con apariencia de botón la comparten.
export function getAppButtonClassName({ variant = 'primary', size = 'md', fullWidth = false, className = '' }: AppButtonClassOptions = {}) {
  const isSpecialAction = variant === 'add' || variant === 'logout';
  const geometry = isSpecialAction ? '' : `${commandGeometry} ${sizeClasses[size]}`;
  const width = fullWidth && !isSpecialAction ? 'w-full' : '';
  return `${geometry} ${width} ${variantClasses[variant]} ${className}`.replace(/\s+/g, ' ').trim();
}
