import type { editor } from 'monaco-editor';
import { faded, isDark, over, parseColor, toHex, type Rgba } from './color';
import type { EditorLook, LookColor, LookShare } from './editor-look';
import type { MonacoApi } from './monaco-api';

type ThemeData = editor.IStandaloneThemeData;

/** What the engine paints with one color of the look. */
const COLORS: Partial<Record<LookColor, readonly string[]>> = {
  bg: ['editor.background', 'editorGutter.background', 'minimap.background', 'editorStickyScroll.background', 'editorCursor.background', 'input.background'],
  color: ['editor.foreground', 'foreground', 'input.foreground', 'icon.foreground', 'diffEditor.unchangedRegionForeground'],
  'caret-color': ['editorCursor.foreground'],
  'line-bg': ['editor.lineHighlightBackground', 'list.hoverBackground', 'editorStickyScrollHover.background'],
  'line-number-color': ['editorLineNumber.foreground'],
  'line-number-active-color': ['editorLineNumber.activeForeground'],
  'guide-color': ['editorIndentGuide.background1', 'diffEditor.diagonalFill'],
  'guide-active-color': ['editorIndentGuide.activeBackground1'],
  'whitespace-color': ['editorWhitespace.foreground'],
  'placeholder-color': ['editor.placeholder.foreground', 'editorGhostText.foreground', 'descriptionForeground', 'editorCodeLens.foreground'],
  'match-border-color': ['editor.findMatchBorder'],
  'bracket-bg': ['editorBracketMatch.background', 'editor.wordHighlightBackground', 'editor.wordHighlightStrongBackground'],
  'bracket-border-color': ['editorBracketMatch.border'],
  'link-color': ['editorLink.activeForeground', 'textLink.foreground', 'editorSuggestWidget.highlightForeground', 'editorSuggestWidget.focusHighlightForeground', 'list.highlightForeground'],
  'widget-bg': ['editorWidget.background', 'editorSuggestWidget.background', 'editorHoverWidget.background', 'menu.background', 'quickInput.background', 'diffEditor.unchangedRegionBackground'],
  'widget-color': ['editorWidget.foreground', 'editorSuggestWidget.foreground', 'editorHoverWidget.foreground', 'menu.foreground', 'quickInput.foreground'],
  'widget-border-color': ['editorWidget.border', 'editorSuggestWidget.border', 'editorHoverWidget.border', 'menu.border', 'menu.separatorBackground', 'input.border'],
  'widget-selected-bg': ['editorSuggestWidget.selectedBackground', 'list.activeSelectionBackground', 'list.focusBackground', 'menu.selectionBackground', 'quickInputList.focusBackground'],
  'widget-selected-color': ['editorSuggestWidget.selectedForeground', 'list.activeSelectionForeground', 'list.focusForeground', 'menu.selectionForeground', 'quickInputList.focusForeground'],
  'focus-color': ['focusBorder', 'inputOption.activeBorder'],
  'scrollbar-color': ['scrollbarSlider.background'],
  'scrollbar-hover-color': ['scrollbarSlider.hoverBackground', 'scrollbarSlider.activeBackground'],
  'error-color': ['editorError.foreground'],
  'warning-color': ['editorWarning.foreground', 'editorLightBulb.foreground'],
  'info-color': ['editorInfo.foreground', 'editorHint.foreground'],
  'piece-punct-color': [1, 2, 3, 4, 5, 6].map((level) => `editorBracketHighlight.foreground${level}`),
  'piece-error-color': ['editorBracketHighlight.unexpectedBracket.foreground'],
};

/** A color of the look lying over the text's ground, let through by one of its shares. */
const SHARED: readonly (readonly [LookColor, LookShare, readonly string[]])[] = [
  ['selection-color', 'selection-opacity', ['editor.selectionBackground']],
  ['match-color', 'match-opacity', ['editor.findMatchHighlightBackground', 'editor.findMatchBackground']],
  ['inserted-color', 'diff-line-opacity', ['diffEditor.insertedLineBackground', 'diffEditorGutter.insertedLineBackground']],
  ['removed-color', 'diff-line-opacity', ['diffEditor.removedLineBackground', 'diffEditorGutter.removedLineBackground']],
];

/**
 * What the engine draws on its own and the field does not want: lines its frame already has, and the fill under the
 * characters that changed in a diff, which the field's styles underline instead (monacofield.css).
 */
const CLEAR = ['scrollbar.shadow', 'editorOverviewRuler.border', 'diffEditor.insertedTextBackground', 'diffEditor.removedTextBackground'];

/**
 * What the engine's tokenizers call the pieces of a text, by the piece of the look that colors each. A name also
 * covers the longer ones that start with it (`string` covers `string.sql`), unless one of those is listed too.
 */
const PIECES: readonly (readonly [string, LookColor])[] = [
  ['comment', 'piece-comment-color'],
  ['string', 'piece-text-color'],
  ['string.escape', 'piece-constant-color'],
  ['string.key.json', 'piece-name-color'],
  ['regexp', 'piece-text-color'],
  ['number', 'piece-number-color'],
  ['keyword', 'piece-keyword-color'],
  ['keyword.json', 'piece-constant-color'],
  ['constant', 'piece-constant-color'],
  ['predefined', 'piece-constant-color'],
  ['variable.predefined', 'piece-constant-color'],
  ['operator', 'piece-operator-color'],
  ['delimiter', 'piece-punct-color'],
  ['tag', 'piece-tag-color'],
  ['metatag', 'piece-tag-color'],
  ['attribute.name', 'piece-name-color'],
  ['attribute.value', 'piece-text-color'],
  ['attribute.value.number', 'piece-number-color'],
  ['attribute.value.unit', 'piece-number-color'],
  ['attribute.value.hex', 'piece-number-color'],
  ['key', 'piece-name-color'],
  ['annotation', 'piece-name-color'],
  ['type', 'piece-type-color'],
  ['namespace', 'piece-type-color'],
  ['invalid', 'piece-error-color'],
];

/**
 * The engine's theme for a look. Nothing is taken over from the engine's built-in themes for the text: a piece
 * the look names no color for is drawn in the text's own color, so every color on the text is one of the look's.
 * A color the look does not give is left to the engine's default for a light or a dark ground.
 */
export function themeOf(look: EditorLook): ThemeData {
  // A color nothing gave arrives transparent (monacofield.css): the engine keeps its own there.
  const read = (name: LookColor): Rgba | null => {
    const color = parseColor(look.values[name] ?? '');
    return color && color.a > 0 ? color : null;
  };
  const ground = read('bg');
  const dark = ground ? isDark(ground) : look.dark;
  const colors: Record<string, string> = {};
  const paint = (keys: readonly string[], color: Rgba | null) => {
    if (color) for (const key of keys) colors[key] = toHex(color);
  };
  for (const [name, keys] of Object.entries(COLORS) as [LookColor, readonly string[]][]) paint(keys, read(name));
  for (const [name, share, keys] of SHARED) {
    const color = read(name);
    const part = parseFloat(look.values[share] ?? '');
    if (color && Number.isFinite(part)) paint(keys, faded(color, part));
  }
  paint(CLEAR, { r: 0, g: 0, b: 0, a: 0 });

  // A piece's color is written without its alpha: over the ground, as it shows.
  const solid = (name: LookColor): string | undefined => {
    const color = read(name);
    if (!color) return undefined;
    return toHex(ground && color.a < 1 ? over(color, ground) : { ...color, a: 1 }).slice(1);
  };
  const rules: editor.ITokenThemeRule[] = [{ token: '', foreground: solid('color'), background: ground ? toHex({ ...ground, a: 1 }).slice(1) : undefined }];
  for (const [token, name] of PIECES) {
    const foreground = solid(name);
    if (foreground) rules.push(token === 'comment' ? { token, foreground, fontStyle: 'italic' } : { token, foreground });
  }
  rules.push({ token: 'emphasis', fontStyle: 'italic' }, { token: 'strong', fontStyle: 'bold' });
  return { base: look.highContrast ? (dark ? 'hc-black' : 'hc-light') : dark ? 'vs-dark' : 'vs', inherit: false, rules, colors };
}

/** The themes made so far for one engine, by the look each was made from. */
const made = new WeakMap<object, Map<string, string>>();

/**
 * Shows `look` in the engine: its theme is made once and named, then set. The engine has one theme for the whole
 * page, so the look read last is the one every editor shows.
 */
export function showLook(monaco: MonacoApi, look: EditorLook): string {
  let themes = made.get(monaco);
  if (!themes) made.set(monaco, (themes = new Map()));
  const key = JSON.stringify([look.values, look.highContrast, look.dark]);
  let name = themes.get(key);
  if (!name) {
    name = `mx-look-${themes.size + 1}`;
    monaco.editor.defineTheme(name, themeOf(look));
    themes.set(key, name);
  }
  monaco.editor.setTheme(name);
  return name;
}
