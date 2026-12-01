import { ApiTable } from '../../shared/ApiTable';
import { Example } from '../../shared/Example';
import { Rich } from '../../shared/Rich';
import { Section } from '../../shared/Section';
import ReadOnly from './examples/ReadOnly';
import readOnlySource from './examples/ReadOnly.tsx?raw';
import Review from './examples/Review';
import reviewSource from './examples/Review.tsx?raw';

const PROPS = [
  ['value', '`Bind<string>`', "`''`", 'The changed text, which the user edits. `x-model` provides two-way binding.'],
  ['original', '`Bind<string>`', "`''`", 'The text the value is compared with. The user cannot change it.'],
  ['originalLabel', '`Bind<string>`', 'the label', 'The name of the original text for screen readers, which tells it from the changed one.'],
  ['language', '`Bind<string>`', "`'plaintext'`", 'The language of both texts.'],
  ['sideBySide', '`Bind<boolean>`', "the engine's", '`true` shows the two texts beside each other, `false` one text with the changes in it.'],
  ['height, placeholder, lineNumbers, minimap, wordWrap, tabSize, editorOptions', 'see Options', '', "The engine's options. `editorOptions` takes the options of the engine's editor of two texts."],
  ['label, helpText, readOnly, required, rules, enabled …', 'see MonacoEditor', '', 'Everything a field has, as in MonacoEditor.'],
];

const MEMBERS = [
  ['changeCount', '`number`', 'The number of places where the texts differ, as the engine last compared them. Not reactive.'],
  ['goToNextChange() / goToPreviousChange()', '`void`', 'Moves to the next or the previous place where the texts differ.'],
  ['editor', 'read-only', "The engine's editor of two texts; `getOriginalEditor()` and `getModifiedEditor()` give its two editors."],
  ['focus(), format(), insertText(), selectAll(), undo(), redo(), runAction()', 'see Commands', 'They act on the changed text.'],
];

const EVENTS = [
  ['onDiffUpdated(e)', 'Occurs each time the engine has compared the texts. `e`: `{ changes, source }`.'],
  ['onValueChanged(e), onValidated(e), onEditorCreated(e)', 'As in MonacoEditor.'],
];

export default function DiffPage() {
  return (
    <>
      <p class="lead">
        <Rich text="Two texts and what differs between them, as a field. `original` is the text compared with; the value is the changed text, which the user edits and `x-model` binds." />
      </p>

      <Section anchor="review" title="A draft against the saved text">
        <p>
          <Rich text="The engine compares the texts in a worker and tells when it has: `onDiffUpdated` gives the number of changes. Below 900 pixels the engine shows one text even when `sideBySide` is on, unless its option `useInlineViewWhenSpaceIsLimited` is `false`." />
        </p>
        <Example title="Edit, compare, discard" code={reviewSource}>
          <Review />
        </Example>
      </Section>

      <Section anchor="read-only" title="Two versions to read">
        <p>
          <Rich text="With `readOnly` neither text can be changed. `sideBySide` off shows one text with the changes in it." />
        </p>
        <Example title="What changed" code={readOnlySource}>
          <ReadOnly />
        </Example>
      </Section>

      <Section anchor="api" title="API">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={PROPS} />
        <h3>
          <Rich text="Properties and methods" />
        </h3>
        <ApiTable head={['Member', 'Type', 'Description']} rows={MEMBERS} />
        <h3>
          <Rich text="Events" />
        </h3>
        <ApiTable head={['Event', 'Description']} rows={EVENTS} />
      </Section>
    </>
  );
}
