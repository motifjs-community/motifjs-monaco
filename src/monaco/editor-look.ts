/** The colors the engine's theme is made from: each is the field's `--_monaco-editor-<name>`, set from a token. */
export const LOOK_COLORS = [
  'bg',
  'color',
  'selection-color',
  'caret-color',
  'line-bg',
  'line-number-color',
  'line-number-active-color',
  'guide-color',
  'guide-active-color',
  'whitespace-color',
  'placeholder-color',
  'match-color',
  'match-border-color',
  'bracket-bg',
  'bracket-border-color',
  'link-color',
  'widget-bg',
  'widget-color',
  'widget-border-color',
  'widget-selected-bg',
  'widget-selected-color',
  'focus-color',
  'scrollbar-color',
  'scrollbar-hover-color',
  'error-color',
  'warning-color',
  'info-color',
  'inserted-color',
  'removed-color',
  'piece-keyword-color',
  'piece-text-color',
  'piece-number-color',
  'piece-constant-color',
  'piece-operator-color',
  'piece-punct-color',
  'piece-comment-color',
  'piece-type-color',
  'piece-name-color',
  'piece-tag-color',
  'piece-error-color',
] as const;

/** How much of a color shows where it lies over the text's ground, from 0 to 1. */
export const LOOK_SHARES = ['selection-opacity', 'match-opacity', 'diff-line-opacity'] as const;

export type LookColor = (typeof LOOK_COLORS)[number];
export type LookShare = (typeof LOOK_SHARES)[number];

/** The CSS name of a value of the look on the field. */
export const lookName = (name: LookColor | LookShare): string => `--_monaco-editor-${name}`;

/** What a field read of the look for the engine: the values as the browser computed them, and the font of the text. */
export interface EditorLook {
  /** By `LookColor` and `LookShare`; `''` where the styles give none. */
  readonly values: Readonly<Record<string, string>>;
  readonly fontFamily: string;
  /** In pixels; 0 where the styles give none. */
  readonly fontSize: number;
  /** In pixels; 0 where the styles give none. */
  readonly lineHeight: number;
  /** The page shows its high contrast theme. */
  readonly highContrast: boolean;
  /** The page shows a dark theme: what the engine starts from when the look gives no ground. */
  readonly dark: boolean;
}
