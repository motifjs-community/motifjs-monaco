import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** Read-only, disabled, and disabled through the container that holds the editor. */
export default function States() {
  const s = reactive({ locked: false, off: false, groupOff: false, script: 'const answer = 42;' });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Read-only" variant="outline" toggle x-model={() => s.locked} />
        <Button text="Disable the editor" variant="outline" toggle x-model={() => s.off} />
        <Button text="Disable the group" variant="outline" toggle x-model={() => s.groupOff} />
      </Stack>
      <Stack enabled={() => !s.groupOff}>
        <MonacoEditor label="Script" language="javascript" height="8rem" minimap={false} readOnly={() => s.locked} enabled={() => !s.off} x-model={() => s.script} />
      </Stack>
    </Stack>
  );
}
