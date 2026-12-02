# Commands and the engine

> @motifx-community/monaco 0.1.0-beta.0

The field has methods for what an app's own toolbar does. Everything else the engine can do is reached through its editor, which the field hands over when it is created.

## The field's methods

The methods do nothing before the engine is loaded. A text inserted is the user's change: it is written to `x-model` and reported by `onValueChanged` with `byUser`.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** The field's own methods: what a toolbar of the app would call. */
export default function Commands() {
  const s = reactive({ json: '{"name":"orders","pageSize":50,"columns":["id","customer","total"]}', log: '' });
  let field: MonacoEditor | null = null;

  const format = async () => {
    s.log = (await field?.format()) ? 'Formatted.' : 'This language has no formatter.';
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Format" variant="outline" onclick={format} />
        <Button text="Insert text" variant="outline" onclick={() => field?.insertText('"sort": "id", ')} />
        <Button text="Select all" variant="outline" onclick={() => field?.selectAll()} />
        <Button text="Undo" variant="outline" onclick={() => field?.undo()} />
        <Button text="Redo" variant="outline" onclick={() => field?.redo()} />
        <output class="docs-log">{() => s.log}</output>
      </Stack>
      <MonacoEditor label="Settings" language="json" height="12rem" minimap={false} x-model={() => s.json} ref={(c: MonacoEditor) => (field = c)} />
    </Stack>
  );
}
```

## The engine's editor

`onEditorCreated` gives the engine's editor and its API once, when the editor is created: the place to add actions, keys, completion providers or listeners of the engine. What is added to the editor goes with it when the field is disposed.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor, type EditorCreatedEventArgs, type StandaloneEditor } from '@motifx-community/monaco';
import { Stack } from '@motifx-community/ui';

/** The engine's own API, from the moment its editor is created: an action with a key, and the caret's position. */
export default function Engine() {
  const s = reactive({ query: 'select id, name\nfrom customers', position: '', runs: 0 });

  const created = ({ editor, monaco }: EditorCreatedEventArgs<StandaloneEditor>) => {
    editor.onDidChangeCursorPosition((e) => (s.position = `Line ${e.position.lineNumber}, column ${e.position.column}`));
    editor.addAction({
      id: 'docs.run',
      label: 'Run the query',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => void s.runs++,
    });
  };

  return (
    <Stack>
      <MonacoEditor label="Query" language="sql" height="8rem" minimap={false} helpText="Ctrl+Enter (Cmd+Enter) runs it." onEditorCreated={created} x-model={() => s.query} />
      <Stack orientation="horizontal" wrap align="center">
        <output class="docs-log">{() => s.position}</output>
        <output class="docs-log">{() => `Ran ${s.runs} time(s)`}</output>
      </Stack>
    </Stack>
  );
}
```

In code, `whenReady()` waits for the same editor:

```tsx
const script = new MonacoEditor({ label: 'Script', language: 'typescript' });
panel.controls.add(script);

const editor = await script.whenReady();
editor.revealLineInCenter(120);
```

## API

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` | `boolean` | Puts focus in the text. Returns `false` before the engine is loaded and while the field cannot be used. |
| `format()` | `Promise<boolean>` | Formats the whole text. Resolves to `false` when the language has no formatter. |
| `insertText(text)` | `void` | Puts the text in place of the selection, or at the caret, as one step the user can undo. |
| `selectAll()` | `void` | Selects the whole text. |
| `undo() / redo()` | `void` | Steps through the editor's own history. |
| `runAction(id)` | `Promise<boolean>` | Runs an action of the engine by its id. Resolves to `false` when there is no such action now. |
| `whenReady()` | `Promise<editor>` | Resolves with the engine's editor: at once if it is already there. |
| `refresh()` | `void` | Reads `editorOptions` again after it was changed in place. |

### Properties

| Property | Description |
| --- | --- |
| `editor` | The engine's editor object; `null` until the engine is loaded and the field is in the page. |
| `monaco` | The engine's API (`editor`, `languages`, `Uri`, `KeyMod`, `KeyCode`, `Range` …); `null` until it is loaded. |
| `focused` | Whether the text has focus. Not reactive. |

### Events

| Event | Description |
| --- | --- |
| `onEditorCreated(e)` | Occurs once, when the engine's editor is created. `e`: `{ editor, monaco, source }`. |
