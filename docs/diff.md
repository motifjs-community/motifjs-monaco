# MonacoDiffEditor

> @motifx-community/monaco 0.1.0-beta.0

Two texts and what differs between them, as a field. `original` is the text compared with; the value is the changed text, which the user edits and `x-model` binds.

## A draft against the saved text

The engine compares the texts in a worker and tells when it has: `onDiffUpdated` gives the number of changes. Below 900 pixels the engine shows one text even when `sideBySide` is on, unless its option `useInlineViewWhenSpaceIsLimited` is `false`.

```tsx
import { reactive } from '@motifx/core';
import { MonacoDiffEditor, type EditorCreatedEventArgs, type StandaloneDiffEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SAVED = "select id, name\nfrom customers\nwhere city = 'Ankara'\norder by name";
const DRAFT = "select id, name, phone\nfrom customers\nwhere city = 'Ankara'\n  and active = 1\norder by name";

/** A draft compared with the saved text: the draft is the value, bound and edited; the saved text is `original`. */
export default function Review() {
  const s = reactive({ draft: DRAFT, beside: true, changes: 0, line: 1 });
  let field: MonacoDiffEditor | null = null;

  const created = ({ editor }: EditorCreatedEventArgs<StandaloneDiffEditor>) => {
    editor.getModifiedEditor().onDidChangeCursorPosition((e) => (s.line = e.position.lineNumber));
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Side by side" variant="outline" toggle x-model={() => s.beside} />
        <Button text="Previous change" variant="outline" onclick={() => field?.goToPreviousChange()} />
        <Button text="Next change" variant="outline" onclick={() => field?.goToNextChange()} />
        <Button text="Discard the changes" variant="outline" onclick={() => (s.draft = SAVED)} />
        <output class="docs-log">{() => (s.changes ? `${s.changes} change(s), caret on line ${s.line}` : 'No changes')}</output>
      </Stack>
      <MonacoDiffEditor
        label="Query"
        language="sql"
        height="14rem"
        original={SAVED}
        originalLabel="Saved query"
        sideBySide={() => s.beside}
        editorOptions={{ useInlineViewWhenSpaceIsLimited: false }}
        onDiffUpdated={(e) => (s.changes = e.changes)}
        onEditorCreated={created}
        x-model={() => s.draft}
        ref={(c: MonacoDiffEditor) => (field = c)}
      />
    </Stack>
  );
}
```

## Two versions to read

With `readOnly` neither text can be changed. `sideBySide` off shows one text with the changes in it.

```tsx
import { MonacoDiffEditor } from '@motifx-community/monaco';

const BEFORE = '{\n  "name": "orders",\n  "pageSize": 50\n}';
const AFTER = '{\n  "name": "orders",\n  "pageSize": 100,\n  "sort": "id"\n}';

/** Two versions to read: neither text can be changed, and the changes are shown in one text. */
export default function ReadOnly() {
  return <MonacoDiffEditor label="What changed" language="json" height="10rem" original={BEFORE} originalLabel="Before" value={AFTER} sideBySide={false} readOnly />;
}
```

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Bind<string>` | `''` | The changed text, which the user edits. `x-model` provides two-way binding. |
| `original` | `Bind<string>` | `''` | The text the value is compared with. The user cannot change it. |
| `originalLabel` | `Bind<string>` | the label | The name of the original text for screen readers, which tells it from the changed one. |
| `language` | `Bind<string>` | `'plaintext'` | The language of both texts. |
| `sideBySide` | `Bind<boolean>` | the engine's | `true` shows the two texts beside each other, `false` one text with the changes in it. |
| `height, placeholder, lineNumbers, minimap, wordWrap, tabSize, editorOptions` | see Options |  | The engine's options. `editorOptions` takes the options of the engine's editor of two texts. |
| `label, helpText, readOnly, required, rules, enabled …` | see MonacoEditor |  | Everything a field has, as in MonacoEditor. |

### Properties and methods

| Member | Type | Description |
| --- | --- | --- |
| `changeCount` | `number` | The number of places where the texts differ, as the engine last compared them. Not reactive. |
| `goToNextChange() / goToPreviousChange()` | `void` | Moves to the next or the previous place where the texts differ. |
| `editor` | read-only | The engine's editor of two texts; `getOriginalEditor()` and `getModifiedEditor()` give its two editors. |
| `focus(), format(), insertText(), selectAll(), undo(), redo(), runAction()` | see Commands | They act on the changed text. |

### Events

| Event | Description |
| --- | --- |
| `onDiffUpdated(e)` | Occurs each time the engine has compared the texts. `e`: `{ changes, source }`. |
| `onValueChanged(e), onValidated(e), onEditorCreated(e)` | As in MonacoEditor. |
