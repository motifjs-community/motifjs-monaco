import { ApiTable } from '../../shared/ApiTable';
import { Example } from '../../shared/Example';
import { Rich } from '../../shared/Rich';
import { Section } from '../../shared/Section';
import Documents from './examples/Documents';
import documentsSource from './examples/Documents.tsx?raw';

const MEMBERS = [
  ['path', '`Bind<string>`', "The path of the text shown: `'src/orders.ts'`. A path with a scheme (`file:///…`) is taken as it is."],
  ['language', '`Bind<string>`', 'Given, it is the language of every document shown. Not given, the engine tells the language from the path.'],
  ['closePath(path)', '`void`', 'Disposes the text of a path, with its undo history and its place: for a document the app closed. Nothing for the one shown now.'],
];

export default function DocumentsPage() {
  return (
    <>
      <p class="lead">
        <Rich text="One editor can show one document of several. Each `path` is a text of its own in the engine: it keeps its content, its undo history, and the caret, the selection and the scroll position the user left it with." />
      </p>

      <Section anchor="path" title="A document per path">
        <p>
          <Rich text="Change `path` and the value together, as a tab strip of the app would: they arrive in either order and are applied as one. The text of the document left is not touched. When only the path changes, the field takes the text of the document shown as its value." />
        </p>
        <Example title="Three documents, one editor" code={documentsSource}>
          <Documents />
        </Example>
        <p>
          <Rich text="The texts the field makes go with it when it is disposed. A text the engine already has under a path is shown as it is, and is left when the field goes: it belongs to whoever made it." />
        </p>
      </Section>

      <Section anchor="api" title="API">
        <ApiTable head={['Member', 'Type', 'Description']} rows={MEMBERS} />
      </Section>
    </>
  );
}
