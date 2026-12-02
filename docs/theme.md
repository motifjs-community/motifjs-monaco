# Theme and tokens

> @motifx-community/monaco 0.1.0-beta.0

The engine draws the text with a theme of its own. The field makes that theme from the look of the place it stands in: the colors and the font come from tokens, the same way the kit's own fields take theirs.

## From the look

The editor follows the design language, the theme and the density of the page, and a page that follows the system. Change them in the top bar: the editors here change with it, with nothing written in the app. The colors of the text follow the kit's own text pieces: keywords take the accent color, quoted texts the success color and numbers the caution color, each one a color the design system gives for text on a surface.

The engine has one theme for the whole page. Every editor shows the look that was read last, so set the tokens where every editor of the page sees them.

## Colors of the app's own

Each color is a token. Set one on any element to change it for the editors inside: in the app's stylesheet, or for a theme or a design language alone. A dark editor needs every color the text is drawn with, so none of them is left on a ground it was not meant for:

```tsx
/* A dark editor on any page: every color the text is drawn with is given. */
.own-look {
  --mx-monaco-editor-bg: var(--mx-color-ink-10);
  --mx-monaco-editor-color: var(--mx-color-ivory-95);
  --mx-monaco-editor-line-number-color: var(--mx-color-ivory-78);
  --mx-monaco-editor-piece-keyword-color: var(--mx-color-brass-light1);
  --mx-monaco-editor-piece-text-color: var(--mx-color-jade-86);
  --mx-monaco-editor-piece-number-color: var(--mx-color-lemon-84);
  /* … */
}
```

The field reads its tokens when the look of the page changes. After a change the page does not tell of (a class added by the app), `refresh()` has them read again. `theme` names a theme of the engine to show instead: a built-in one, or one the app defined with the engine's `defineTheme`.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SCRIPT = `// The total of an order, with its tax.
export function total(lines: number[], tax = 0.2): string {
  const sum = lines.reduce((all, line) => all + line, 0);
  return \`Total: \${(sum * (1 + tax)).toFixed(2)}\`;
}`;

/**
 * The editor takes its colors from tokens. A class of the app sets them for the editors inside it (docs.css,
 * `.docs-own-look`); `refresh()` tells the field that the tokens changed under it. `theme` shows a theme of the
 * engine instead.
 */
export default function OwnLook() {
  const s = reactive({ own: false, engine: false, script: SCRIPT });
  let field: MonacoEditor | null = null;

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Colors of the app's own" variant="outline" toggle x-model={() => s.own} onclick={() => field?.refresh()} />
        <Button text="A theme of the engine" variant="outline" toggle x-model={() => s.engine} />
      </Stack>
      <div class={() => (s.own ? 'docs-own-look' : '')}>
        <MonacoEditor
          label="Script"
          language="typescript"
          height="11rem"
          minimap={false}
          theme={() => (s.engine ? 'hc-black' : undefined)}
          x-model={() => s.script}
          ref={(c: MonacoEditor) => (field = c)}
        />
      </div>
    </Stack>
  );
}
```

## Tokens

The value beside each token is the design system token it takes by default.

### The text and its ground

| Token | Default | Colors |
| --- | --- | --- |
| `--mx-monaco-editor-bg` | `color.bg.surface` | The ground of the text, the margin and the small map. |
| `--mx-monaco-editor-color` | `color.fg.primary` | The text, and every piece no token below colors. |
| `--mx-monaco-editor-caret-color` | `color.fg.primary` | The caret. |
| `--mx-monaco-editor-selection-color, -selection-opacity` | `color.accent.solid`, `0.2` | The selection: the color, and how much of it shows over the ground. |
| `--mx-monaco-editor-line-bg` | `color.fill.subtle.secondary` | The line the caret is in. |
| `--mx-monaco-editor-line-number-color, -line-number-active-color` | `color.fg.secondary`, `color.fg.primary` | The line numbers, and the number of the line the caret is in. |
| `--mx-monaco-editor-guide-color, -guide-active-color` | `color.stroke.divider`, `color.stroke.control.strong` | The indent guides. |
| `--mx-monaco-editor-whitespace-color` | `color.fg.disabled` | Spaces and tabs, when they are shown. |
| `--mx-monaco-editor-placeholder-color` | `color.fg.secondary` | The placeholder, and suggestions written into the text. |
| `--mx-monaco-editor-match-color, -match-opacity, -match-border-color` | `color.caution.solid`, `0.25`, `color.accent.solid` | What a search found, and the frame of the match the caret is at. |
| `--mx-monaco-editor-bracket-bg, -bracket-border-color` | `color.fill.subtle.secondary`, `color.stroke.control.strong` | The bracket that matches the one at the caret. |
| `--mx-monaco-editor-link-color` | `color.accent.fg` | Links, and the letters typed in a list of suggestions. |
| `--mx-monaco-editor-error-color, -warning-color, -info-color` | `color.danger.fg`, `color.caution.fg`, `color.fg.secondary` | The lines under the problems. |
| `--mx-monaco-editor-scrollbar-color, -scrollbar-hover-color` | `color.stroke.control.secondary`, `color.stroke.control.strong` | The scroll bars. |
| `--mx-monaco-editor-focus-color` | `focus.ring.color` | The focus mark of the engine's own parts. |

### The pieces of the text

| Token | Default | Colors |
| --- | --- | --- |
| `--mx-monaco-editor-piece-keyword-color` | `color.accent.fg` | Keywords. |
| `--mx-monaco-editor-piece-text-color` | `color.success.fg` | Quoted texts, attribute values. |
| `--mx-monaco-editor-piece-number-color` | `color.caution.fg` | Numbers and units. |
| `--mx-monaco-editor-piece-constant-color` | `color.accent.fg` | `true`, `false` and `null`, escapes, what a language has built in. |
| `--mx-monaco-editor-piece-operator-color, -piece-punct-color` | `color.fg.secondary` | Operators; brackets, commas and other punctuation. |
| `--mx-monaco-editor-piece-comment-color` | `color.fg.secondary` | Comments, in italics. |
| `--mx-monaco-editor-piece-type-color, -piece-name-color` | `color.fg.primary` | Types; the names of attributes and keys. |
| `--mx-monaco-editor-piece-tag-color` | `color.accent.fg` | Tags of markup. |
| `--mx-monaco-editor-piece-error-color` | `color.danger.fg` | What the language cannot read. |

### What opens over the text

| Token | Default | Colors |
| --- | --- | --- |
| `--mx-monaco-editor-widget-bg, -widget-color, -widget-border-color` | `color.bg.card`, `color.fg.primary`, `color.stroke.card` | What opens over the text: suggestions, the hover, the find box, menus and the command list. |
| `--mx-monaco-editor-widget-selected-bg, -widget-selected-color` | `color.accent.subtle`, `color.accent.on-subtle` | The row chosen in a list of those. |

### MonacoDiffEditor

| Token | Default | Colors |
| --- | --- | --- |
| `--mx-monaco-editor-inserted-color, -removed-color` | `color.success.solid`, `color.danger.solid` | The ground of the lines added and removed, and the line under the characters that changed. |
| `--mx-monaco-editor-diff-line-opacity` | `0.12` | How much of those colors shows on a line. |
| `--mx-monaco-editor-diff-mark-width` | `border.width.2` | The width of the line under the characters that changed. |

### Size, font and state

| Token | Default | Sets |
| --- | --- | --- |
| `--mx-monaco-editor-height` | `20rem` | The height of the editor. The `height` prop sets it for one field. |
| `--mx-monaco-editor-font-family, -font-size, -line-height` | `font.family.mono`, `font.size.body`, `font.line.body` | The font of the text. `editorOptions` wins: its `fontFamily`, `fontSize` and `lineHeight` are the developer's. |
| `--mx-monaco-editor-disabled-opacity` | `opacity.disabled` | How a disabled editor is dimmed. |

## API

| Member | Type | Description |
| --- | --- | --- |
| `theme` | `Bind<string \| undefined>` | The name of a theme of the engine to show instead of the one made from the look. |
| `refresh()` | `void` | Reads the tokens again, with the options and the markers. |
