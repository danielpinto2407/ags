import type { TenantTheme } from '@/domain/tenant';

export type CoachBranding = Pick<
  TenantTheme,
  | 'primaryColor'
  | 'secondaryColor'
  | 'backgroundColor'
  | 'accentColor'
  | 'surfaceColor'
  | 'textColor'
  | 'mutedColor'
  | 'borderColor'
  | 'warmAccentColor'
  | 'softAccentColor'
  | 'bodyFont'
  | 'displayFont'
>;

const NEUTRAL_BRANDING: CoachBranding = {
  primaryColor: '#71717A',
  secondaryColor: '#52525B',
  backgroundColor: '#09090B',
  accentColor: '#A1A1AA',
  surfaceColor: '#18181B',
  textColor: '#FAFAFA',
  mutedColor: '#A1A1AA',
  borderColor: '#27272A',
  warmAccentColor: '#A1A1AA',
  softAccentColor: '#52525B',
  bodyFont: 'DM Sans',
  displayFont: 'Fraunces',
};

export function toCoachBranding(theme: TenantTheme | null | undefined): CoachBranding {
  return {
    primaryColor: theme?.primaryColor ?? NEUTRAL_BRANDING.primaryColor,
    secondaryColor: theme?.secondaryColor ?? NEUTRAL_BRANDING.secondaryColor,
    backgroundColor: theme?.backgroundColor ?? NEUTRAL_BRANDING.backgroundColor,
    accentColor: theme?.accentColor ?? NEUTRAL_BRANDING.accentColor,
    surfaceColor: theme?.surfaceColor ?? NEUTRAL_BRANDING.surfaceColor,
    textColor: theme?.textColor ?? NEUTRAL_BRANDING.textColor,
    mutedColor: theme?.mutedColor ?? NEUTRAL_BRANDING.mutedColor,
    borderColor: theme?.borderColor ?? NEUTRAL_BRANDING.borderColor,
    warmAccentColor: theme?.warmAccentColor ?? NEUTRAL_BRANDING.warmAccentColor,
    softAccentColor: theme?.softAccentColor ?? NEUTRAL_BRANDING.softAccentColor,
    bodyFont: theme?.bodyFont ?? NEUTRAL_BRANDING.bodyFont,
    displayFont: theme?.displayFont ?? NEUTRAL_BRANDING.displayFont,
  };
}

export function isCoachBrandingValid(branding: CoachBranding): boolean {
  return Object.entries(branding).every(([key, value]) => (
    key.endsWith('Font') || /^#[0-9A-Fa-f]{6}$/.test(value)
  ));
}

export function withBrandingValue(branding: CoachBranding, key: keyof CoachBranding, value: string): CoachBranding {
  const normalized = key.endsWith('Font') || value.startsWith('#') ? value : `#${value}`;
  return { ...branding, [key]: normalized };
}
