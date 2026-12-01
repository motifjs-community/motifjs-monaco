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
