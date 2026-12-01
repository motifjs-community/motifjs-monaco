import { ApiTable } from '../../shared/ApiTable';
import { Code } from '../../shared/Code';
import { Example } from '../../shared/Example';
import { Rich } from '../../shared/Rich';
import { Section } from '../../shared/Section';
import Commands from './examples/Commands';
import commandsSource from './examples/Commands.tsx?raw';
import Engine from './examples/Engine';
import engineSource from './examples/Engine.tsx?raw';

const METHODS = [
  ['focus()', '`boolean`', 'Puts focus in the text. Returns `false` before the engine is loaded and while the field cannot be used.'],
  ['format()', '`Promise<boolean>`', 'Formats the whole text. Resolves to `false` when the language has no formatter.'],
  ['insertText(text)', '`void`', 'Puts the text in place of the selection, or at the caret, as one step the user can undo.'],
  ['selectAll()', '`void`', 'Selects the whole text.'],
  ['undo() / redo()', '`void`', "Steps through the editor's own history."],
  ['runAction(id)', '`Promise<boolean>`', 'Runs an action of the engine by its id. Resolves to `false` when there is no such action now.'],
  ['whenReady()', '`Promise<editor>`', "Resolves with the engine's editor: at once if it is already there."],
  ['refresh()', '`void`', 'Reads `editorOptions` again after it was changed in place.'],
];

const PROPERTIES = [
  ['editor', "The engine's editor object; `null` until the engine is loaded and the field is in the page."],
  ['monaco', "The engine's API (`editor`, `languages`, `Uri`, `KeyMod`, `KeyCode`, `Range` …); `null` until it is loaded."],
  ['focused', 'Whether the text has focus. Not reactive.'],
];

const EVENTS = [['onEditorCreated(e)', "Occurs once, when the engine's editor is created. `e`: `{ editor, monaco, source }`."]];

const WAIT = `
const script = new MonacoEditor({ label: 'Script', language: 'typescript' });
panel.controls.add(script);

const editor = await script.whenReady();
editor.revealLineInCenter(120);
`;

export default function CommandsPage() {
  return (
    <>
      <p class="lead">
        <Rich text="The field has methods for what an app's own toolbar does. Everything else the engine can do is reached through its editor, which the field hands over when it is created." />
      </p>

      <Section anchor="methods" title="The field's methods">
        <p>
          <Rich text="The methods do nothing before the engine is loaded. A text inserted is the user's change: it is written to `x-model` and reported by `onValueChanged` with `byUser`." />
        </p>
        <Example title="A toolbar of the app" code={commandsSource}>
          <Commands />
        </Example>
      </Section>

      <Section anchor="engine" title="The engine's editor">
        <p>
          <Rich text="`onEditorCreated` gives the engine's editor and its API once, when the editor is created: the place to add actions, keys, completion providers or listeners of the engine. What is added to the editor goes with it when the field is disposed." />
        </p>
        <Example title="An action with a key, and the caret" code={engineSource}>
          <Engine />
        </Example>
        <p>
          <Rich text="In code, `whenReady()` waits for the same editor:" />
        </p>
        <Code code={WAIT} />
      </Section>

      <Section anchor="api" title="API">
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
        <h3>
          <Rich text="Properties" />
        </h3>
        <ApiTable head={['Property', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Events" />
        </h3>
        <ApiTable head={['Event', 'Description']} rows={EVENTS} />
      </Section>
    </>
  );
}
