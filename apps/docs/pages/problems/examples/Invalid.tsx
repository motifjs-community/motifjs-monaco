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
