# MonacoEditor

> @motifx-community/monaco 0.1.0-beta.0

A code editor as a field: the Monaco editor in the box of a field, with the label, the help line and the validation every field of the kit has. The value is the text.

## Binding

`x-model` binds the text in both directions. What the user types is written to the state as it is typed, and a text changed in the state is written into the editor as an edit, so the undo history of the user stays.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Stack, TextArea } from '@motifx-community/ui';

/** One text in the state, shown by an editor and by a text area: a change in either reaches the other. */
export default function Bound() {
  const s = reactive({ query: "select id, name\nfrom customers\nwhere city = 'Ankara'\norder by name" });

  return (
    <Stack>
      <MonacoEditor label="&Query" language="sql" height="12rem" helpText={() => `${s.query.length} characters`} x-model={() => s.query} />
      <TextArea label="The same text" rows={4} stretch x-model={() => s.query} />
    </Stack>
  );
}
```

## Language and read-only

`language` and `readOnly` take a value or a function, as every prop does. A function is followed: the editor changes when the state does.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SAMPLES: Record<string, string> = {
  typescript: 'interface Customer {\n  id: number;\n  name: string;\n}\n\nexport function label(customer: Customer): string {\n  return `${customer.id}: ${customer.name}`;\n}',
  json: '{\n  "name": "orders",\n  "pageSize": 50,\n  "columns": ["id", "customer", "total"]\n}',
  css: '.card {\n  display: grid;\n  gap: 1rem;\n  padding: 1.5rem;\n}',
  html: '<section class="card">\n  <h2>Orders</h2>\n  <p>Fifty rows a page.</p>\n</section>',
};

/** The language and the read-only state follow the state: both are props that take a function. */
export default function LanguageAndReadOnly() {
  const s = reactive({ language: 'typescript', code: SAMPLES.typescript, locked: false });

  const show = (language: string) => {
    s.language = language;
    s.code = SAMPLES[language];
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button
          text={() => `Language: ${s.language}`}
          variant="outline"
          menu={Object.keys(SAMPLES).map((language) => ({ text: language, checked: () => s.language === language, click: () => show(language) }))}
        />
        <Button text="Read-only" variant="outline" toggle x-model={() => s.locked} />
      </Stack>
      <MonacoEditor label="Source" language={() => s.language} readOnly={() => s.locked} height="16rem" x-model={() => s.code} />
    </Stack>
  );
}
```

## Programmatic use

An editor is an object: create it with `new`, add it to a container and set its properties. The engine is loaded when the first editor is shown, so a page that shows none never loads it.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** An editor created with `new`, added to a container and changed through its properties. */
export default function Programmatic() {
  const s = reactive({ log: '' });
  let host: Stack | null = null;
  let script: MonacoEditor | null = null;

  const add = () => {
    if (script) return;
    script = new MonacoEditor({ label: 'Script', language: 'javascript', height: '10rem', value: 'const answer = 42;' });
    script.onValueChanged((e) => (s.log = `${e.value.split('\n').length} line(s), changed by ${e.byUser ? 'the user' : 'code'}`));
    host?.controls.add(script);
  };

  const fill = () => {
    if (script) script.value = 'function greet(name) {\n  return `Hello, ${name}`;\n}';
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Add an editor" variant="outline" onclick={add} />
        <Button text="Set its value" variant="outline" onclick={fill} />
        <output class="docs-log">{() => s.log}</output>
      </Stack>
      <Stack ref={(c: Stack) => (host = c)} />
    </Stack>
  );
}
```

## Validation

The editor is validated as every field is: `required`, `rules`, an `error` from outside, alone or in a `ValidationGroup`. An error in the text itself fails the field too, with the error's own message: see [Problems](problems.md).

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack, type ValidationRule } from '@motifx-community/ui';

const RULES: ValidationRule<string>[] = [{ type: 'length', max: 200, message: 'Keep the settings under 200 characters.' }];

/** A required editor with a rule of its own: validated like every other field, and an error in the JSON fails it too. */
export default function Validation() {
  const s = reactive({ settings: '', result: '' });
  let field: MonacoEditor | null = null;

  const save = async () => {
    const valid = await field?.validate();
    s.result = valid ? 'Saved.' : '';
  };

  return (
    <Stack>
      <MonacoEditor
        label="Settings"
        language="json"
        height="10rem"
        helpText="A JSON object."
        required
        rules={RULES}
        x-model={() => s.settings}
        ref={(c: MonacoEditor) => (field = c)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Save" onclick={save} />
        <output class="docs-log">{() => s.result}</output>
      </Stack>
    </Stack>
  );
}
```

## Appearance

The label, the box and the line under it are the field's, and take the design language, the theme and the density of the page. The text inside is drawn by the engine with a theme the field makes from the same look, and makes again when the look changes: see [Theme](theme.md).

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Bind<string>` | `''` | The text. `x-model` provides two-way binding. |
| `language` | `Bind<string>` | `'plaintext'` | The language of the text, an id the engine knows: `typescript`, `json`, `sql` and the others it registers. |
| `height` | `Bind<string>` | `20rem` | The height of the editor, as a CSS length. |
| `placeholder, lineNumbers, minimap, wordWrap, tabSize, editorOptions` | see Options |  | The engine's options. |
| `label, labelMode, helpText, hint` | see Field |  | The parts every field has. |
| `readOnly, required, size, variant, stretch` | see Field |  | The states and the appearance every field has. `stretch` is on unless it is given. |
| `rules, error, validateOn, validationGroup` | see Field |  | Validation works as it does for every field. |
| `markers, checkProblems` | see Problems |  | The places the app marks, and whether an error in the text fails the field. |
| `enabled / disabled, visible, tabStop` | see Options |  | A disabled editor takes no typing and no Tab stop. |
| `theme` | see Theme |  | A theme of the engine to show instead of the one made from the look. |

### Properties

| Property | Access | Description |
| --- | --- | --- |
| `every prop above` | read/write, reactive | Takes a value or a function, as the prop does. |
| `editor, monaco, focused` | read-only | See Commands. |
| `isValid, validationMessage, validating` | read-only, reactive | The result of validation. |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `focus(), format(), insertText(), selectAll(), undo(), redo(), runAction(), whenReady()` | see Commands |  |
| `validate()` | `Promise<boolean>` | Validates the value and shows the result. |
| `resetValidation()` | `void` | Clears the result of earlier validation. |

### Events

| Event | Description |
| --- | --- |
| `onValueChanged(e)` | Occurs when the value changes. `e`: `{ value, previousValue, byUser, source }`. |
| `onValidated(e)` | Occurs when validation finishes. `e`: `{ valid, message, source }`. |
| `onEditorCreated(e)` | Occurs once, when the engine's editor is created. `e`: `{ editor, monaco, source }`. |
