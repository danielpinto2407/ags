import type { CSSProperties } from 'react';
import { PLATFORM_TENANT_THEME } from '@/domain/tenant';

export const PLATFORM_STYLE = {
  '--tenant-primary': PLATFORM_TENANT_THEME.primaryColor,
  '--tenant-on-primary': '#FAFAFA',
  '--tenant-primary-hover': 'color-mix(in srgb, var(--tenant-primary) 82%, #000000)',
  '--tenant-primary-active': 'color-mix(in srgb, var(--tenant-primary) 72%, #000000)',
  '--tenant-on-secondary': '#FAFAFA',
  '--tenant-secondary-hover': 'color-mix(in srgb, var(--tenant-secondary) 82%, #000000)',
  '--tenant-control-hover': 'color-mix(in srgb, var(--tenant-accent) 24%, var(--tenant-surface))',
  '--tenant-background': PLATFORM_TENANT_THEME.backgroundColor,
  '--tenant-accent': PLATFORM_TENANT_THEME.accentColor,
  '--tenant-surface': PLATFORM_TENANT_THEME.surfaceColor,
  '--tenant-text': PLATFORM_TENANT_THEME.textColor,
  '--tenant-muted': PLATFORM_TENANT_THEME.mutedColor,
  '--tenant-border': PLATFORM_TENANT_THEME.borderColor,
  '--tenant-warm-accent': PLATFORM_TENANT_THEME.warmAccentColor,
  '--tenant-soft-accent': PLATFORM_TENANT_THEME.softAccentColor,
  '--tenant-body-font': `"${PLATFORM_TENANT_THEME.bodyFont}"`,
  '--tenant-display-font': `"${PLATFORM_TENANT_THEME.displayFont}"`,
} as CSSProperties;
