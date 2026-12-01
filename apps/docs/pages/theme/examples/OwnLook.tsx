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
