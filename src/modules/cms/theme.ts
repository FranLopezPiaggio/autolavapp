import { themeTokensSchema, type ThemeTokens } from './schemas';
import type { CmsRepo } from './types';

export const PRIME_THEME: ThemeTokens = {
  colors: {
    background: '#0A0A0A',
    surface: '#1A1A1A',
    primary: '#EE1C25',
    accent: '#F01010',
    success: '#00C853',
    text: '#FFFFFF',
    primaryDark: '#600000',
    textMuted: '#A8A8A8',
  },
  radius: '4px',
  font: {
    headings: 'Anton',
    body: 'Inter',
  },
};

export const MOTORSPORT_THEME = PRIME_THEME;

export async function getValidatedTheme(repo: CmsRepo): Promise<ThemeTokens> {
  const row = await repo.getTheme();
  if (!row) return PRIME_THEME;
  const parsed = themeTokensSchema.safeParse(row.tokens);
  return parsed.success ? parsed.data : PRIME_THEME;
}

function resolveFont(name: string): string {
  const normalized = name.toLowerCase();
  if (normalized.includes('anton')) return 'var(--font-anton), Impact, sans-serif';
  if (normalized.includes('oswald')) return 'var(--font-oswald), "Arial Narrow", sans-serif';
  if (normalized.includes('inter')) return 'var(--font-inter), system-ui, sans-serif';
  return name;
}

export function themeToCssVars(tokens: ThemeTokens): string {
  const { colors, radius, font } = tokens;
  return [
    `--site-background: ${colors.background}`,
    `--site-surface: ${colors.surface}`,
    `--site-primary: ${colors.primary}`,
    `--site-primary-dark: ${colors.primaryDark ?? '#600000'}`,
    `--site-accent: ${colors.accent}`,
    `--site-success: ${colors.success}`,
    `--site-text: ${colors.text}`,
    `--site-text-muted: ${colors.textMuted ?? '#A8A8A8'}`,
    `--site-radius: ${radius}`,
    `--site-font-headings: ${resolveFont(font.headings)}`,
    `--site-font-body: ${resolveFont(font.body)}`,
    `--site-font-condensed: var(--font-oswald), "Arial Narrow", sans-serif`,
    `--aui-primary: ${colors.primary}`,
    `--aui-on-primary: #FFFFFF`,
    `--aui-success: ${colors.success}`,
    `--aui-warning: ${colors.accent}`,
    `--aui-danger: ${colors.primary}`,
    `--aui-focus: ${colors.accent}`,
    `--aui-ink: ${colors.text}`,
    `--aui-surface: ${colors.surface}`,
  ]
    .map((line) => `  ${line};`)
    .join('\n');
}
