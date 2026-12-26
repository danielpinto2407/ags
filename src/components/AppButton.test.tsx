import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AppButton from './AppButton';

describe('AppButton', () => {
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

  it('renders icon navigation actions with an accessible label', () => {
    const markup = renderToStaticMarkup(
      <AppButton aria-label="Semana anterior" className="h-10 w-10" type="button" variant="navigation"><span aria-hidden="true">←</span></AppButton>,
    );

    expect(markup).toContain('app-button-navigation');
    expect(markup).toContain('aria-label="Semana anterior"');
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain('type="button"');
  });
});
