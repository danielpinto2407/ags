import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AppButton from './AppButton';
import AppIconButton from './AppIconButton';
import AppSurfaceButton from './AppSurfaceButton';
import AppToggleButton from './AppToggleButton';

describe('button primitives', () => {
  it('renders shared add actions with their icon, label and disabled state', () => {
    const markup = renderToStaticMarkup(
      <AppButton disabled icon={<span>+</span>} type="button" variant="add">Crear ejercicio</AppButton>,
    );

    expect(markup).toContain('app-button-add');
    expect(markup).toContain('type="button"');
    expect(markup).toContain('disabled=""');
    expect(markup).toContain('<span>+</span>Crear ejercicio');
  });

  it('renders logout actions with caller-specific sizing', () => {
    const markup = renderToStaticMarkup(
      <AppButton className="rounded-xl p-2.5" type="button" variant="logout">Cerrar Sesión</AppButton>,
    );

    expect(markup).toContain('app-button-logout');
    expect(markup).toContain('rounded-xl p-2.5');
    expect(markup).toContain('type="button"');
    expect(markup).toContain('Cerrar Sesión');
  });

  it('renders icon-only actions through AppIconButton with an accessible name', () => {
    const markup = renderToStaticMarkup(
      <AppIconButton label="Semana anterior" size="lg" tone="danger" variant="outline"><span aria-hidden="true">←</span></AppIconButton>,
    );

    expect(markup).toContain('app-icon-button-outline');
    expect(markup).toContain('app-icon-button-danger');
    expect(markup).toContain('h-11 w-11');
    expect(markup).toContain('aria-label="Semana anterior"');
    expect(markup).toContain('title="Semana anterior"');
    expect(markup).toContain('type="button"');
  });

  it('applies size, width and loading state to command buttons', () => {
    const markup = renderToStaticMarkup(
      <AppButton fullWidth icon={<span>i</span>} loading size="sm" variant="secondary">Guardar</AppButton>,
    );

    expect(markup).toContain('min-h-9');
    expect(markup).toContain('w-full');
    expect(markup).toContain('app-button-secondary');
    expect(markup).toContain('aria-busy="true"');
    expect(markup).toContain('disabled=""');
    expect(markup).not.toContain('<span>i</span>');
  });

  it('exposes the selected state of toggle buttons and the visual state of surface buttons', () => {
    const toggle = renderToStaticMarkup(<AppToggleButton appearance="chip" selected>Activas</AppToggleButton>);
    const surface = renderToStaticMarkup(<AppSurfaceButton aria-expanded selected>Fila</AppSurfaceButton>);

    expect(toggle).toContain('aria-pressed="true"');
    expect(toggle).toContain('app-toggle-button-chip');
    expect(toggle).toContain('type="button"');
    expect(surface).toContain('data-selected="true"');
    expect(surface).toContain('aria-expanded="true"');
    expect(surface).toContain('type="button"');
  });
});
