import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Cada primitivo compartido que se consolida debe cerrarse con una regla aquí.
// Las excepciones son explícitas y cortas: añadir una requiere justificarla en el catálogo.

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx$/.test(name) && !/\.test\.tsx$/.test(name) ? [path] : [];
  });
}

const sources = sourceFiles(resolve(process.cwd(), 'src')).map((path) => ({
  file: path.replace(/\\/g, '/').replace(/^.*\/src\//, 'src/'),
  source: readFileSync(path, 'utf8'),
}));

const violationsOf = (rule: (file: string, source: string) => boolean) => sources
  .filter(({ file, source }) => rule(file, source))
  .map(({ file }) => file);

const isComponent = (file: string, names: string[]) => names.some((name) => file.endsWith(`components/${name}.tsx`));

// Etiquetas de apertura de un elemento, tolerando `=>` y saltos de línea dentro de las props.
const openingTags = (source: string, tag: string) => [...source.matchAll(new RegExp(`<${tag}\\b(?:=>|[^<>])*>`, 'g'))].map((match) => match[0]);

describe('UI primitives contract', () => {
  it('renders text-like inputs only through AppInput; native inputs are limited to checkbox, range, color and the primitives that own them', () => {
    const owners = ['AppInput', 'DateField', 'PasswordField', 'ProfileImagePicker', 'SelectModalField'];
    const allowedTypes = /type="(checkbox|range|color)"/;
    const violations = violationsOf((file, source) => !isComponent(file, owners)
      && openingTags(source, 'input').some((tag) => !allowedTypes.test(tag)));
    expect(violations).toEqual([]);
  });

  it('renders links that look like buttons through getAppButtonClassName', () => {
    const textLinkOwners = ['ExerciseVideoPreview'];
    const violations = violationsOf((file, source) => !isComponent(file, textLinkOwners)
      && openingTags(source, 'a').length > 0
      && !source.includes('getAppButtonClassName'));
    expect(violations).toEqual([]);
  });

  it('does not make non-interactive elements clickable', () => {
    const tags = 'div|span|li|p|article|section|img|header|main|aside|label';
    const clickable = new RegExp(`<(${tags})\\b(?:=>|[^<>])*\\bonClick=`);
    // ModalShell solo detiene la propagación dentro del panel; no es una acción.
    const violations = violationsOf((file, source) => !isComponent(file, ['ModalShell'])
      && (clickable.test(source) || /role="button"/.test(source)));
    expect(violations).toEqual([]);
  });

  it('keeps hard-coded command-button colors inside the button primitives', () => {
    const owners = ['AppButton', 'AppIconButton', 'AppToggleButton', 'AppSurfaceButton', 'StatusToggle'];
    const commandColors = /bg-brand-(500|600|700)[^"'`]*text-white|text-white[^"'`]*bg-brand-(500|600|700)|hover:bg-brand-action-hover/;
    const violations = violationsOf((file, source) => !isComponent(file, owners) && commandColors.test(source));
    expect(violations).toEqual([]);
  });

  it('keeps button class logic in the shared stylesheet, not in screens', () => {
    const owners = ['AppButton', 'AppIconButton', 'AppToggleButton', 'AppSurfaceButton'];
    const violations = violationsOf((file, source) => !isComponent(file, owners)
      && /app-(button|icon-button|toggle-button|surface-button)\b/.test(source));
    expect(violations).toEqual([]);
  });
});
