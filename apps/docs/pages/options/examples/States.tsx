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
