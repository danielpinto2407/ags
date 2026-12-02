import { describe, expect, it } from 'vitest';
import { DEFAULT_TENANT_THEME } from '@/domain/tenant';
import { isCoachBrandingValid, toCoachBranding, withBrandingValue } from '@/domain/coachBranding';

describe('coach branding', () => {
  it('uses the tenant theme and falls back to neutral values without one', () => {
    expect(toCoachBranding(DEFAULT_TENANT_THEME).primaryColor).toBe(DEFAULT_TENANT_THEME.primaryColor);
    expect(toCoachBranding(null)).toMatchObject({ primaryColor: '#71717A', bodyFont: 'DM Sans', displayFont: 'Fraunces' });
  });

  it('adds the # prefix to colors but not to fonts', () => {
    const branding = toCoachBranding(null);
    expect(withBrandingValue(branding, 'primaryColor', 'ff0000').primaryColor).toBe('#ff0000');
    expect(withBrandingValue(branding, 'primaryColor', '#00ff00').primaryColor).toBe('#00ff00');
    expect(withBrandingValue(branding, 'bodyFont', 'Inter').bodyFont).toBe('Inter');
  });

  it('accepts only six-digit hexadecimal colors', () => {
    const branding = toCoachBranding(null);
    expect(isCoachBrandingValid(branding)).toBe(true);
    expect(isCoachBrandingValid(withBrandingValue(branding, 'primaryColor', 'ff00'))).toBe(false);
    expect(isCoachBrandingValid(withBrandingValue(branding, 'textColor', 'zzzzzz'))).toBe(false);
    expect(isCoachBrandingValid(withBrandingValue(branding, 'displayFont', 'Sora'))).toBe(true);
  });
});
