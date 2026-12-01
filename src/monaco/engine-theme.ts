import { resolveTheme } from '@motifx-community/design-system';

/**
 * What the engine's theme starts from: whether the page shows a dark theme, and whether it is the high contrast
 * one. The colors themselves come from the field's tokens (look-theme.ts); this decides the engine's defaults for
 * what no token gives.
 */
export function pageTheme(): { dark: boolean; highContrast: boolean } {
  const theme = resolveTheme();
  return { dark: theme !== 'light', highContrast: theme === 'high-contrast' };
}
