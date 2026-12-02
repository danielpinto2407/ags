import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import AppButton from '@/components/AppButton';
import FeedbackMessage from '@/components/FeedbackMessage';
import LoadingState from '@/components/LoadingState';

interface ScreenBoundaryProps {
  children: ReactNode;
  loadingMessage?: string;
}

interface ScreenBoundaryState {
  failed: boolean;
}

class ScreenErrorBoundary extends Component<{ children: ReactNode }, ScreenBoundaryState> {
  state: ScreenBoundaryState = { failed: false };

  static getDerivedStateFromError(): ScreenBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Screen failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="space-y-3 p-4">
        <FeedbackMessage kind="error" message="No pudimos mostrar esta pantalla. Revisa tu conexión e inténtalo nuevamente." />
        <AppButton variant="secondary" onClick={() => window.location.reload()}>Reintentar</AppButton>
      </div>
    );
  }
}

// Wraps lazily loaded screens: one loading state while the chunk downloads and one retry path if it fails.
export default function ScreenBoundary({ children, loadingMessage = 'Cargando…' }: ScreenBoundaryProps) {
  return (
    <ScreenErrorBoundary>
      <Suspense fallback={<LoadingState message={loadingMessage} />}>{children}</Suspense>
    </ScreenErrorBoundary>
  );
}
