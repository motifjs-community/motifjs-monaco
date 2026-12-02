# Markers and problems

> @motifx-community/monaco 0.1.0-beta.0

A place in the text can carry a marker: an error, a warning or a note, underlined in the text and shown in the overview beside it. The app gives its own markers; the language services of the engine add theirs.

## Markers and problems

`markers` takes the places the app marks: what the server answered, a check of the app's own. `problems` gives every marker the text carries now, the app's own and the ones a language service found, and `onProblemsChanged` tells when they change. A problem's `owner` is `field` for the markers given, and the engine's name of the service for the others.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor, type MonacoMarker, type MonacoProblem } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const key = (p: MonacoProblem) => `${p.owner}:${p.startLineNumber}:${p.startColumn}:${p.message}`;

/** A marker the app gives, beside the ones the engine's JSON service finds; the list under the editor shows both. */
export default function Problems() {
  const s = reactive({
    json: '{\n  "name": "orders",\n  "pageSize": 5000,\n  "sort": \n}',
    markers: [] as MonacoMarker[],
    problems: [] as MonacoProblem[],
  });

  // What a server would answer: the page size is over its limit.
  const check = () => {
    s.markers = [{ message: 'The page size cannot be more than 1000.', severity: 'warning', startLineNumber: 3, startColumn: 15, endColumn: 19, source: 'server' }];
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Check on the server" variant="outline" onclick={check} />
        <Button text="Clear its answer" variant="outline" onclick={() => (s.markers = [])} />
        <output class="docs-log">{() => `${s.problems.length} problem(s)`}</output>
      </Stack>
      <MonacoEditor
        label="Settings"
        language="json"
        height="10rem"
        minimap={false}
        markers={() => s.markers}
        onProblemsChanged={(e) => (s.problems = [...e.problems])}
        x-model={() => s.json}
      />
      <ul class="docs-problems">
        {s.problems.map((p) => (
          <li key={key(p)} data-severity={p.severity}>
            <strong>{p.severity}</strong> {`line ${p.startLineNumber}: ${p.message} (${p.owner})`}
          </li>
        ))}
      </ul>
    </Stack>
  );
}
```

## Errors and validation

An error among the problems makes the field invalid, with the error's own message: `validate()` fails, and so does a `ValidationGroup` the field is in. This holds for the markers given and for what a language service found; warnings and notes do not count. A field that was validated follows its problems from then on: it checks itself again when they change. `checkProblems` set to `false` leaves the problems out of the validation.

A language service answers a little after the text changes: about half a second for the engine's own. A validation asked for inside that time waits for the answer, up to 750 ms from the change. A text no service looks at is not waited for.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** An error in the text fails the field: when it is validated, and again by itself as the problems change. */
export default function Invalid() {
  const s = reactive({ settings: '{\n  "pageSize": \n}', check: true, result: '' });
  let field: MonacoEditor | null = null;

  const save = async () => {
    s.result = (await field?.validate()) ? 'Saved.' : 'Not saved.';
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Save" onclick={save} />
        <Button text="Errors fail the field" variant="outline" toggle x-model={() => s.check} />
        <output class="docs-log">{() => s.result}</output>
      </Stack>
      <MonacoEditor
        label="Settings"
        language="json"
        height="9rem"
        minimap={false}
        checkProblems={() => s.check}
        x-model={() => s.settings}
        ref={(c: MonacoEditor) => (field = c)}
      />
    </Stack>
  );
}
```

## API

### Members

| Member | Type | Description |
| --- | --- | --- |
| `markers` | `Bind<readonly MonacoMarker[]>` | The places the app marks. A function is followed; an array changed in place is read again on `refresh()`. |
| `checkProblems` | `Bind<boolean>` | Whether an error among the problems makes the field invalid. The default is `true`. |
| `problems` | `readonly MonacoProblem[]` | Every marker the text carries now. Empty before the engine is loaded. Not reactive. |
| `onProblemsChanged(e)` | event | Occurs when the markers of the text change. `e`: `{ problems, errors, warnings, source }`. |

### MonacoMarker

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | `string` |  | What is wrong. Shown when the pointer rests on the place. |
| `severity` | `'error' \| 'warning' \| 'info' \| 'hint'` | `'error'` | How serious it is. |
| `startLineNumber` | `number` |  | The first line, counted from 1. A line past the end of the text is the last line. |
| `startColumn` | `number` | `1` | The first column, counted from 1. |
| `endLineNumber` | `number` | the first line | The last line. |
| `endColumn` | `number` | the end of the last line | The column after the last character. |
| `source` | `string` | — | Who says so, shown with the message. |
| `code` | `string` | — | A code of the problem, shown with the message. |

A `MonacoProblem` has the same fields, all of them filled in, and `owner`.
