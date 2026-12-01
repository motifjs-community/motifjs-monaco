import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack, type ValidationRule } from '@motifx-community/ui';

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

const RULES: ValidationRule<string>[] = [{ type: 'custom', check: isJson, message: 'Enter valid JSON.' }];

/** A required editor with a rule of its own: validated like every other field. */
export default function Validation() {
  const s = reactive({ settings: '', result: '' });
  let field: MonacoEditor | null = null;

  const save = async () => {
    const valid = await field?.validate();
    s.result = valid ? 'Saved.' : '';
  };

  return (
    <Stack>
      <MonacoEditor
        label="Settings"
        language="json"
        height="10rem"
        helpText="A JSON object."
        required
        rules={RULES}
        x-model={() => s.settings}
        ref={(c: MonacoEditor) => (field = c)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Save" onclick={save} />
        <output class="docs-log">{() => s.result}</output>
      </Stack>
    </Stack>
  );
}
