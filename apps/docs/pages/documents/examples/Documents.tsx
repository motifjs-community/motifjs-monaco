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
