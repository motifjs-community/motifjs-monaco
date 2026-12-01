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
