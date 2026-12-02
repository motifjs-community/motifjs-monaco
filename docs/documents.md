# Several documents

> @motifx-community/monaco 0.1.0-beta.0

One editor can show one document of several. Each `path` is a text of its own in the engine: it keeps its content, its undo history, and the caret, the selection and the scroll position the user left it with.

## A document per path

Change `path` and the value together, as a tab strip of the app would: they arrive in either order and are applied as one. The text of the document left is not touched. When only the path changes, the field takes the text of the document shown as its value.

```tsx
import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const FILES = [
  { path: 'src/orders.ts', text: "import { total } from './total';\n\nexport const orders = [{ id: 1, lines: [20, 30] }];\n\nconsole.log(total(orders[0].lines));" },
  { path: 'src/total.ts', text: 'export function total(lines: number[]): number {\n  return lines.reduce((sum, line) => sum + line, 0);\n}' },
  { path: 'settings.json', text: '{\n  "pageSize": 50\n}' },
];

/** One editor, three documents: each keeps its own text, its undo history and the place the user was in it. */
export default function Documents() {
  const files = reactive(FILES.map((file) => ({ ...file })));
  const s = reactive({ active: 0 });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button
          text={() => `Document: ${files[s.active].path}`}
          variant="outline"
          menu={files.map((file, index) => ({ text: file.path, checked: () => s.active === index, click: () => (s.active = index) }))}
        />
        <output class="docs-log">{() => `${files[s.active].text.split('\n').length} line(s)`}</output>
      </Stack>
      <MonacoEditor label="Source" height="14rem" minimap={false} path={() => files[s.active].path} x-model={() => files[s.active].text} />
    </Stack>
  );
}
```

The texts the field makes go with it when it is disposed. A text the engine already has under a path is shown as it is, and is left when the field goes: it belongs to whoever made it.

## API

| Member | Type | Description |
| --- | --- | --- |
| `path` | `Bind<string>` | The path of the text shown: `'src/orders.ts'`. A path with a scheme (`file:///…`) is taken as it is. |
| `language` | `Bind<string>` | Given, it is the language of every document shown. Not given, the engine tells the language from the path. |
| `closePath(path)` | `void` | Disposes the text of a path, with its undo history and its place: for a document the app closed. Nothing for the one shown now. |
