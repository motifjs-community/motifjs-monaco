import { reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

/** An editor created with `new`, added to a container and changed through its properties. */
export default function Programmatic() {
  const s = reactive({ log: '' });
  let host: Stack | null = null;
  let script: MonacoEditor | null = null;

  const add = () => {
    if (script) return;
    script = new MonacoEditor({ label: 'Script', language: 'javascript', height: '10rem', value: 'const answer = 42;' });
    script.onValueChanged((e) => (s.log = `${e.value.split('\n').length} line(s), changed by ${e.byUser ? 'the user' : 'code'}`));
    host?.controls.add(script);
  };

  const fill = () => {
    if (script) script.value = 'function greet(name) {\n  return `Hello, ${name}`;\n}';
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Add an editor" variant="outline" onclick={add} />
        <Button text="Set its value" variant="outline" onclick={fill} />
        <output class="docs-log">{() => s.log}</output>
      </Stack>
      <Stack ref={(c: Stack) => (host = c)} />
    </Stack>
  );
}
