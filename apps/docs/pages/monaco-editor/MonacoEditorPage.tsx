import { ApiTable } from '../../shared/ApiTable';
import { Example } from '../../shared/Example';
import { Rich } from '../../shared/Rich';
import { Section } from '../../shared/Section';
import Bound from './examples/Bound';
import boundSource from './examples/Bound.tsx?raw';
import LanguageAndReadOnly from './examples/LanguageAndReadOnly';
import languageSource from './examples/LanguageAndReadOnly.tsx?raw';
import Programmatic from './examples/Programmatic';
import programmaticSource from './examples/Programmatic.tsx?raw';
import Validation from './examples/Validation';
import validationSource from './examples/Validation.tsx?raw';

const PROPS = [
  ['value', '`Bind<string>`', "`''`", 'The text. `x-model` provides two-way binding.'],
  ['language', '`Bind<string>`', "`'plaintext'`", 'The language of the text, an id the engine knows: `typescript`, `json`, `sql` and the others it registers.'],
  ['height', '`Bind<string>`', '`20rem`', 'The height of the editor, as a CSS length.'],
  ['placeholder, lineNumbers, minimap, wordWrap, tabSize, editorOptions', 'see Options', '', "The engine's options."],
  ['label, labelMode, helpText, hint', 'see Field', '', 'The parts every field has.'],
  ['readOnly, required, size, variant, stretch', 'see Field', '', 'The states and the appearance every field has. `stretch` is on unless it is given.'],
  ['rules, error, validateOn, validationGroup', 'see Field', '', 'Validation works as it does for every field.'],
  ['markers, checkProblems', 'see Problems', '', 'The places the app marks, and whether an error in the text fails the field.'],
  ['enabled / disabled, visible, tabStop', 'see Options', '', 'A disabled editor takes no typing and no Tab stop.'],
  ['theme', 'see Theme', '', 'A theme of the engine to show instead of the one made from the look.'],
];

const PROPERTIES = [
  ['every prop above', 'read/write, reactive', 'Takes a value or a function, as the prop does.'],
  ['editor, monaco, focused', 'read-only', 'See Commands.'],
  ['isValid, validationMessage, validating', 'read-only, reactive', 'The result of validation.'],
];

const METHODS = [
  ['focus(), format(), insertText(), selectAll(), undo(), redo(), runAction(), whenReady()', 'see Commands', ''],
  ['validate()', '`Promise<boolean>`', 'Validates the value and shows the result.'],
  ['resetValidation()', '`void`', 'Clears the result of earlier validation.'],
];

const EVENTS = [
  ['onValueChanged(e)', 'Occurs when the value changes. `e`: `{ value, previousValue, byUser, source }`.'],
  ['onValidated(e)', 'Occurs when validation finishes. `e`: `{ valid, message, source }`.'],
  ['onEditorCreated(e)', "Occurs once, when the engine's editor is created. `e`: `{ editor, monaco, source }`."],
];

export default function MonacoEditorPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A code editor as a field: the Monaco editor in the box of a field, with the label, the help line and the validation every field of the kit has. The value is the text." />
      </p>

      <Section anchor="binding" title="Binding">
        <p>
          <Rich text="`x-model` binds the text in both directions. What the user types is written to the state as it is typed, and a text changed in the state is written into the editor as an edit, so the undo history of the user stays." />
        </p>
        <Example title="One text, two fields" code={boundSource}>
          <Bound />
        </Example>
      </Section>

      <Section anchor="language" title="Language and read-only">
        <p>
          <Rich text="`language` and `readOnly` take a value or a function, as every prop does. A function is followed: the editor changes when the state does." />
        </p>
        <Example title="Following the state" code={languageSource}>
          <LanguageAndReadOnly />
        </Example>
      </Section>

      <Section anchor="programmatic" title="Programmatic use">
        <p>
          <Rich text="An editor is an object: create it with `new`, add it to a container and set its properties. The engine is loaded when the first editor is shown, so a page that shows none never loads it." />
        </p>
        <Example title="Created with new" code={programmaticSource}>
          <Programmatic />
        </Example>
      </Section>

      <Section anchor="validation" title="Validation">
        <p>
          <Rich text="The editor is validated as every field is: `required`, `rules`, an `error` from outside, alone or in a `ValidationGroup`. An error in the text itself fails the field too, with the error's own message: see [Problems](/problems)." />
        </p>
        <Example title="A required editor with a rule" code={validationSource}>
          <Validation />
        </Example>
      </Section>

      <Section anchor="appearance" title="Appearance">
        <p>
          <Rich text="The label, the box and the line under it are the field's, and take the design language, the theme and the density of the page. The text inside is drawn by the engine with a theme the field makes from the same look, and makes again when the look changes: see [Theme](/theme)." />
        </p>
      </Section>

      <Section anchor="api" title="API">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
        <h3>
          <Rich text="Properties" />
        </h3>
        <ApiTable head={['Property', 'Access', 'Description']} rows={PROPERTIES} />
        <h3>
          <Rich text="Methods" />
        </h3>
        <ApiTable head={['Method', 'Returns', 'Description']} rows={METHODS} />
        <h3>
          <Rich text="Events" />
        </h3>
        <ApiTable head={['Event', 'Description']} rows={EVENTS} />
      </Section>
    </>
  );
}
