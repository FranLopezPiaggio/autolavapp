import { themeTokensSchema, type ThemeTokens } from './schemas';
import type { CmsRepo } from './types';

export const MOTORSPORT_THEME: ThemeTokens = {
  colors: {
    background: '#0B0B0C',
    surface: '#141416',
    primary: '#E10600',
    accent: '#FFD500',
    success: '#00C853',
    text: '#FAFAFA',
  },
  radius: '12px',
  font: {
    headings: 'system-ui, sans-serif',
    body: 'system-ui, sans-serif',
  },
};

export async function getValidatedTheme(repo: CmsRepo): Promise<ThemeTokens> {
  const row = await repo.getTheme();
  if (!row) return MOTORSPORT_THEME;
  const parsed = themeTokensSchema.safeParse(row.tokens);
  return parsed.success ? parsed.data : MOTORSPORT_THEME;
}

export function themeToCssVars(tokens: ThemeTokens): string {
  const { colors, radius, font } = tokens;
  return [
    `--site-background: ${colors.background}`,
    `--site-surface: ${colors.surface}`,
    `--site-primary: ${colors.primary}`,
    `--site-accent: ${colors.accent}`,
    `--site-success: ${colors.success}`,
    `--site-text: ${colors.text}`,
    `--site-radius: ${radius}`,
    `--site-font-headings: ${font.headings}`,
    `--site-font-body: ${font.body}`,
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
