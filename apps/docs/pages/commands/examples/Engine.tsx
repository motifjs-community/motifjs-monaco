import { reactive } from '@motifx/core';
import { MonacoEditor, type EditorCreatedEventArgs, type StandaloneEditor } from '@motifx-community/monaco';
import { Stack } from '@motifx-community/ui';

/** The engine's own API, from the moment its editor is created: an action with a key, and the caret's position. */
export default function Engine() {
  const s = reactive({ query: 'select id, name\nfrom customers', position: '', runs: 0 });

  const created = ({ editor, monaco }: EditorCreatedEventArgs<StandaloneEditor>) => {
    editor.onDidChangeCursorPosition((e) => (s.position = `Line ${e.position.lineNumber}, column ${e.position.column}`));
    editor.addAction({
      id: 'docs.run',
      label: 'Run the query',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => void s.runs++,
    });
  };

  return (
    <Stack>
      <MonacoEditor label="Query" language="sql" height="8rem" minimap={false} helpText="Ctrl+Enter (Cmd+Enter) runs it." onEditorCreated={created} x-model={() => s.query} />
      <Stack orientation="horizontal" wrap align="center">
        <output class="docs-log">{() => s.position}</output>
        <output class="docs-log">{() => `Ran ${s.runs} time(s)`}</output>
      </Stack>
    </Stack>
  );
}
