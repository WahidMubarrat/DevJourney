/**
 * DevJourney theme — 1:1 mirror of DESIGN.md front-matter tokens.
 * Source of truth: DESIGN.md. Never hardcode these values elsewhere;
 * import from here.
 */

import { Platform } from 'react-native';

export const colors = {
  background: '#0B1220',
  surface: '#131C2E',
  surfaceHover: '#1B2537',
  border: '#26324A',
  textPrimary: '#E6EDF7',
  textSecondary: '#93A0B4',
  textDisabled: '#5B6577',
  primary: '#10B981',
  primaryPressed: '#0DA271',
  onPrimary: '#05231A',
  danger: '#F87171',
  warning: '#FBBF24',
  info: '#60A5FA',
  statusUp: '#34D399',
  statusDown: '#F87171',
  statusUnknown: '#64748B',
} as const;

export const typeColors = {
  problem: '#60A5FA',
  hackathon: '#A78BFA',
  skill: '#A3E635',
  certification: '#FBBF24',
} as const;

/** ~12% tint of each type color over background (DESIGN.md chip recipe). */
export const typeChipBackgrounds = {
  problem: '#1A2332',
  hackathon: '#1D1A33',
  skill: '#1B2617',
  certification: '#2B2312',
} as const;

export type EntryType = keyof typeof typeColors;

export const typography = {
  display: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  h1: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
  h2: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  monoStat: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700' as const,
    fontFamily: undefined as string | undefined, // set per-platform below
  },
};

/** Platform monospace faces for the "numbers as code" brand rule (DESIGN.md). */
export const monoFontFamily = Platform.select({
  ios: 'Menlo',
  default: 'monospace',
}) as string;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  full: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const layout = {
  touchTarget: 44,
  fabSize: 56,
  screenPaddingH: spacing.md,
  bottomInset: spacing.xl,
  scrim: 'rgba(4, 8, 18, 0.65)',
} as const;

/** Aggregate export for tests/tools that want everything at once. */
export const tokens = { colors, typeColors, typeChipBackgrounds, typography, radius, spacing, layout };
