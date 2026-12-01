import { resolveTheme } from '@motifx-community/design-system';

/** The engine's built-in theme for the theme the page shows. */
export function engineTheme(): string {
  const theme = resolveTheme();
  if (theme === 'dark') return 'vs-dark';
  if (theme === 'high-contrast') return 'hc-black';
  return 'vs';
}
