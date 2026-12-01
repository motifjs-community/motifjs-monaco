import { describe, expect, it } from 'vitest';
import { FakeMonaco } from '../../tests/fakes/FakeMonaco';
import { parseColor, toHex } from './color';
import type { EditorLook } from './editor-look';
import { engineLanguage } from './engine-language';
import { showLook, themeOf } from './look-theme';

function look(values: Record<string, string>, more: Partial<EditorLook> = {}): EditorLook {
  return { values, fontFamily: '', fontSize: 0, lineHeight: 0, highContrast: false, dark: false, ...more };
}

describe('parseColor', () => {
  it('reads a color as a browser computes one and as a token gives one', () => {
    const hex = (text: string) => {
      const color = parseColor(text);
      return color && toHex(color);
    };
    expect(hex('rgb(248, 247, 243)')).toBe('#f8f7f3');
    expect(hex('rgba(0, 0, 0, 0.5)')).toBe('#00000080');
    expect(hex('rgb(0 0 0 / 50%)')).toBe('#00000080');
    expect(hex('rgb(255 128 0 / 0.2)')).toBe('#ff800033');
    expect(hex('color(srgb 1 0.5 0 / 0.5)')).toBe('#ff800080');
    expect(hex('color(srgb 0 0 0)')).toBe('#000000');
    expect(hex('#abc')).toBe('#aabbcc');
    expect(hex(' #AABBCCDD ')).toBe('#aabbccdd');
    expect(hex('transparent')).toBe('#00000000');
  });

  it('leaves what it cannot read to the engine', () => {
    for (const text of ['', 'red', 'oklch(0.7 0.1 30)', 'color(display-p3 1 0 0)', 'var(--x)', 'rgb(1, 2)']) expect(parseColor(text)).toBeNull();
  });
});

describe('themeOf', () => {
  it('paints the engine with the colors of the look, starting from a light or a dark ground', () => {
    const light = themeOf(look({ bg: 'rgb(248, 247, 243)', color: 'rgb(29, 28, 26)', 'caret-color': '#1d1c1a' }));
    expect(light.base).toBe('vs');
    expect(light.colors['editor.background']).toBe('#f8f7f3');
    expect(light.colors['minimap.background']).toBe('#f8f7f3');
    expect(light.colors['editor.foreground']).toBe('#1d1c1a');
    expect(light.colors['editorCursor.foreground']).toBe('#1d1c1a');
    expect(themeOf(look({ bg: 'rgb(46, 45, 42)' })).base).toBe('vs-dark');
    expect(themeOf(look({ bg: 'rgb(0, 0, 0)' }, { highContrast: true })).base).toBe('hc-black');
    expect(themeOf(look({ bg: 'rgb(255, 255, 255)' }, { highContrast: true })).base).toBe('hc-light');
  });

  it('takes nothing over from the built-in themes: a piece with no color of its own is drawn in the text’s', () => {
    const theme = themeOf(look({ bg: '#ffffff', color: '#111111', 'piece-keyword-color': '#983318', 'piece-text-color': '#006402', 'piece-comment-color': '#5e5c55' }));
    expect(theme.inherit).toBe(false);
    const rule = (token: string) => theme.rules.find((r) => r.token === token);
    expect(rule('')).toEqual({ token: '', foreground: '111111', background: 'ffffff' });
    expect(rule('keyword')).toEqual({ token: 'keyword', foreground: '983318' });
    expect(rule('string')).toEqual({ token: 'string', foreground: '006402' });
    expect(rule('comment')).toEqual({ token: 'comment', foreground: '5e5c55', fontStyle: 'italic' });
    // No color given for numbers: no rule, so they take the text's color.
    expect(rule('number')).toBeUndefined();
  });

  it('writes a see-through piece color as it shows over the ground', () => {
    const theme = themeOf(look({ bg: '#ffffff', 'piece-punct-color': 'rgba(0, 0, 0, 0.5)' }));
    expect(theme.rules.find((r) => r.token === 'delimiter')?.foreground).toBe('808080');
  });

  it('lets a color lying over the text through by its share, and leaves out what the look does not give', () => {
    const theme = themeOf(look({ bg: '#ffffff', 'selection-color': 'rgb(194, 69, 35)', 'selection-opacity': '0.2', 'inserted-color': '#006402', 'diff-line-opacity': '0.5', 'match-color': '#754702' }));
    expect(theme.colors['editor.selectionBackground']).toBe('#c2452333');
    expect(theme.colors['diffEditor.insertedLineBackground']).toBe('#00640280');
    // A share that is missing gives no color, and the engine keeps its own.
    expect(theme.colors['editor.findMatchHighlightBackground']).toBeUndefined();
    expect(theme.colors['diffEditor.removedLineBackground']).toBeUndefined();
    // A color nothing gave arrives transparent.
    expect(themeOf(look({ bg: 'rgba(0, 0, 0, 0)', color: 'rgba(0, 0, 0, 0)' })).colors['editor.background']).toBeUndefined();
  });

  it('starts from the page’s theme when the look gives no ground', () => {
    expect(themeOf(look({})).base).toBe('vs');
    expect(themeOf(look({}, { dark: true })).base).toBe('vs-dark');
  });
});

describe('showLook', () => {
  it('makes the theme of a look once, and sets it each time', () => {
    const monaco = new FakeMonaco();
    const first = showLook(monaco.api, look({ bg: '#ffffff' }));
    expect(showLook(monaco.api, look({ bg: '#ffffff' }))).toBe(first);
    const second = showLook(monaco.api, look({ bg: '#000000' }));
    expect(second).not.toBe(first);
    expect(monaco.themes.size).toBe(2);
    expect(monaco.themeSets).toEqual([first, first, second]);
    expect(monaco.shownTheme?.base).toBe('vs-dark');
  });
});

describe('engineLanguage', () => {
  it('finds the engine’s language for a locale, and none for English or one it lacks', () => {
    expect(engineLanguage('tr-TR')).toBe('tr');
    expect(engineLanguage('de')).toBe('de');
    expect(engineLanguage('pt')).toBe('pt-br');
    expect(engineLanguage('pt_BR')).toBe('pt-br');
    expect(engineLanguage('zh-Hant-TW')).toBe('zh-tw');
    expect(engineLanguage('zh')).toBe('zh-cn');
    expect(engineLanguage('en-US')).toBeNull();
    expect(engineLanguage('ar')).toBeNull();
  });
});
