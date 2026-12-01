import { ApiTable } from '../../shared/ApiTable';
import { Example } from '../../shared/Example';
import { Section } from '../../shared/Section';
import EngineOptions from './examples/EngineOptions';
import engineSource from './examples/EngineOptions.tsx?raw';
import States from './examples/States';
import statesSource from './examples/States.tsx?raw';
import Toggles from './examples/Toggles';
import togglesSource from './examples/Toggles.tsx?raw';

const PROPS = [
  ['placeholder', 'Bind<string>', "''", 'Shown while the editor is empty.'],
  ['lineNumbers', 'Bind<boolean>', "the engine's", 'Shows the line numbers.'],
  ['minimap', 'Bind<boolean>', "the engine's", 'Shows the small map of the text beside it.'],
  ['wordWrap', 'Bind<boolean>', "the engine's", 'Wraps lines that do not fit.'],
  ['tabSize', 'Bind<number>', "the engine's", 'The width of a tab, in spaces.'],
  ['editorOptions', 'Bind<MonacoEditorOptions>', '—', "Any other option of the engine, as the engine's updateOptions takes them."],
  ['readOnly', 'Bind<boolean>', 'false', 'The text can be read, selected and copied, and not changed.'],
  ['enabled / disabled', 'Bind<boolean>', 'true', 'A disabled editor takes no typing and no Tab stop. A container that is disabled disables it too.'],
  ['visible', 'Bind<boolean>', 'true', 'false hides the field. The editor and its text stay.'],
  ['tabStop', 'Bind<boolean>', 'true', 'false takes the editor out of the Tab order.'],
];

export default function OptionsPage() {
  return (
    <>
      <p class="lead">
        The engine has several hundred options. The ones most forms change have a prop of their own; every other one goes through{' '}
        <code>editorOptions</code>. An option that is not given is left to the engine.
      </p>

      <Section anchor="props" title="Options with a prop">
        <p>
          <code>placeholder</code>, <code>lineNumbers</code>, <code>minimap</code>, <code>wordWrap</code> and <code>tabSize</code> take a value or a
          function, and are settable properties as well.
        </p>
        <Example title="Following the state" code={togglesSource}>
          <Toggles />
        </Example>
      </Section>

      <Section anchor="engine-options" title="Every other option">
        <p>
          <code>editorOptions</code> takes the engine's own options object. A function is followed; a plain object changed in place is read again on{' '}
          <code>refresh()</code>. What the field decides itself wins over it: the value, the language, <code>readOnly</code>, the name for screen
          readers, the Tab stop, and the props above when they are given.
        </p>
        <Example title="A function of the state" code={engineSource}>
          <EngineOptions />
        </Example>
      </Section>

      <Section anchor="states" title="Read-only and disabled">
        <p>
          A read-only editor keeps its Tab stop: its text can be read, selected and copied. A disabled one takes no typing and no Tab stop, and is
          drawn dimmed; an editor inside a disabled container is disabled with it, at once. <code>visible</code> hides the field and shows it again
          with its text, its undo history and its place as they were.
        </p>
        <Example title="Read-only, disabled, hidden" code={statesSource}>
          <States />
        </Example>
      </Section>

      <Section anchor="api" title="API">
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
      </Section>
    </>
  );
}
