# Options and states

> @motifx-community/monaco 0.1.0-beta.0

The engine has several hundred options. The ones most forms change have a prop of their own; every other one goes through `editorOptions`. An option that is not given is left to the engine.

## Options with a prop

`placeholder`, `lineNumbers`, `minimap`, `wordWrap` and `tabSize` take a value or a function, and are settable properties as well.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** The options that have a prop of their own follow the state, as every prop does. */
export default function Toggles() {
  const s = reactive({ numbers: true, map: false, wrap: true, notes: '' });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Line numbers" variant="outline" toggle x-model={() => s.numbers} />
        <Button text="Minimap" variant="outline" toggle x-model={() => s.map} />
        <Button text="Word wrap" variant="outline" toggle x-model={() => s.wrap} />
      </Stack>
      <MonacoEditor
        label="Notes"
        language="markdown"
        height="12rem"
        placeholder="Write the release notes"
        lineNumbers={() => s.numbers}
        minimap={() => s.map}
        wordWrap={() => s.wrap}
        tabSize={2}
        x-model={() => s.notes}
      />
    </Stack>
  );
}
```

## Every other option

`editorOptions` takes the engine's own options object. A function is followed; a plain object changed in place is read again on `refresh()`. What the field decides itself wins over it: the value, the language, `readOnly`, the name for screen readers, the Tab stop, and the props above when they are given.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SIZES = [12, 14, 18];

/** Any other option of the engine goes through `editorOptions`, a value or a function. */
export default function EngineOptions() {
  const s = reactive({ size: 14, code: 'body {\n\tmargin: 0;\n\tfont: 100%/1.5 system-ui;\n}' });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text={() => `Font size: ${s.size}`} variant="outline" menu={SIZES.map((size) => ({ text: String(size), checked: () => s.size === size, click: () => (s.size = size) }))} />
      </Stack>
      <MonacoEditor
        label="Styles"
        language="css"
        height="10rem"
        minimap={false}
        editorOptions={() => ({ fontSize: s.size, renderWhitespace: 'all', scrollBeyondLastLine: false, folding: false })}
        x-model={() => s.code}
      />
    </Stack>
  );
}
```

## Read-only and disabled

A read-only editor keeps its Tab stop: its text can be read, selected and copied. A disabled one takes no typing and no Tab stop, and is drawn dimmed; an editor inside a disabled container is disabled with it, at once. `visible` hides the field and shows it again with its text, its undo history and its place as they were.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** Read-only, disabled, disabled through the container that holds the editor, and hidden. */
export default function States() {
  const s = reactive({ locked: false, off: false, groupOff: false, hidden: false, script: 'const answer = 42;' });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Read-only" variant="outline" toggle x-model={() => s.locked} />
        <Button text="Disable the editor" variant="outline" toggle x-model={() => s.off} />
        <Button text="Disable the group" variant="outline" toggle x-model={() => s.groupOff} />
        <Button text="Hide the editor" variant="outline" toggle x-model={() => s.hidden} />
      </Stack>
      <Stack enabled={() => !s.groupOff}>
        <MonacoEditor
          label="Script"
          language="javascript"
          height="8rem"
          minimap={false}
          readOnly={() => s.locked}
          enabled={() => !s.off}
          visible={() => !s.hidden}
          x-model={() => s.script}
        />
      </Stack>
    </Stack>
  );
}
```

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `Bind<string>` | `''` | Shown while the editor is empty. |
| `lineNumbers` | `Bind<boolean>` | the engine's | Shows the line numbers. |
| `minimap` | `Bind<boolean>` | the engine's | Shows the small map of the text beside it. |
| `wordWrap` | `Bind<boolean>` | the engine's | Wraps lines that do not fit. |
| `tabSize` | `Bind<number>` | the engine's | The width of a tab, in spaces. |
| `editorOptions` | `Bind<MonacoEditorOptions>` | — | Any other option of the engine, as the engine's `updateOptions` takes them. |
| `readOnly` | `Bind<boolean>` | `false` | The text can be read, selected and copied, and not changed. |
| `enabled / disabled` | `Bind<boolean>` | `true` | A disabled editor takes no typing and no Tab stop. A container that is disabled disables it too. |
| `visible` | `Bind<boolean>` | `true` | `false` hides the field. The editor and its text stay. |
| `tabStop` | `Bind<boolean>` | `true` | `false` takes the editor out of the Tab order. |
