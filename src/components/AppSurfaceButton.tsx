import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface AppSurfaceButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  children: ReactNode;
}

// Botón que envuelve contenido libre (filas, tarjetas, pestañas con icono y texto).
// El llamador aporta ARIA (aria-expanded, aria-pressed, aria-current) y la geometría.
export default function AppSurfaceButton({
  selected = false,
  children,
  className = '',
  type = 'button',
  ...buttonProps
}: AppSurfaceButtonProps) {
  return (
    <button
      className={`app-surface-button ${className}`.trim()}
      data-selected={selected || undefined}
      type={type}
      {...buttonProps}
    >
      {children}
    </button>
  );
}
