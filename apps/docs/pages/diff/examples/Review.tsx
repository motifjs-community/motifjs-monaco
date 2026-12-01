import { reactive } from '@motifx/core';
import { MonacoDiffEditor, type EditorCreatedEventArgs, type StandaloneDiffEditor } from '@motifx-community/monaco';
import { Button, Stack } from '@motifx-community/ui';

const SAVED = "select id, name\nfrom customers\nwhere city = 'Ankara'\norder by name";
const DRAFT = "select id, name, phone\nfrom customers\nwhere city = 'Ankara'\n  and active = 1\norder by name";

/** A draft compared with the saved text: the draft is the value, bound and edited; the saved text is `original`. */
export default function Review() {
  const s = reactive({ draft: DRAFT, beside: true, changes: 0, line: 1 });
  let field: MonacoDiffEditor | null = null;

  const created = ({ editor }: EditorCreatedEventArgs<StandaloneDiffEditor>) => {
    editor.getModifiedEditor().onDidChangeCursorPosition((e) => (s.line = e.position.lineNumber));
  };

  return (
    <Stack>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Side by side" variant="outline" toggle x-model={() => s.beside} />
        <Button text="Previous change" variant="outline" onclick={() => field?.goToPreviousChange()} />
        <Button text="Next change" variant="outline" onclick={() => field?.goToNextChange()} />
        <Button text="Discard the changes" variant="outline" onclick={() => (s.draft = SAVED)} />
        <output class="docs-log">{() => (s.changes ? `${s.changes} change(s), caret on line ${s.line}` : 'No changes')}</output>
      </Stack>
      <MonacoDiffEditor
        label="Query"
        language="sql"
        height="14rem"
        original={SAVED}
        originalLabel="Saved query"
        sideBySide={() => s.beside}
        editorOptions={{ useInlineViewWhenSpaceIsLimited: false }}
        onDiffUpdated={(e) => (s.changes = e.changes)}
        onEditorCreated={created}
        x-model={() => s.draft}
        ref={(c: MonacoDiffEditor) => (field = c)}
      />
    </Stack>
  );
}
