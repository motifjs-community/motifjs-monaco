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
