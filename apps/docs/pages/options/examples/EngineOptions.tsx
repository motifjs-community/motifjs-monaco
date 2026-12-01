import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SIZES = [12, 14, 18];

/** Any other option of the engine goes through `editorOptions`, a value or a function. */
export default function EngineOptions() {
  const s = reactive({ size: 14, code: 'body {\n\tmargin: 0;\n\tfont: 100%/1.5 system-ui;\n}' });

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text={() => `Font size: ${s.size}`} variant="outline" menu={SIZES.map((size) => ({ text: String(size), checked: () => s.size === size, click: () => (s.size = size) }))} />
      </Stack>
      <MonacoEditor
        label="Styles"
        language="css"
        height="10rem"
        minimap={false}
        editorOptions={() => ({ fontSize: s.size, renderWhitespace: 'all', scrollBeyondLastLine: false, folding: false })}
        x-model={() => s.code}
      />
    </Stack>
  );
}
