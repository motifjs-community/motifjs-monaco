import { ApiTable } from '../../shared/ApiTable';
import { Example } from '../../shared/Example';
import { Rich } from '../../shared/Rich';
import { Section } from '../../shared/Section';
import Invalid from './examples/Invalid';
import invalidSource from './examples/Invalid.tsx?raw';
import Problems from './examples/Problems';
import problemsSource from './examples/Problems.tsx?raw';

const MEMBERS = [
  ['markers', '`Bind<readonly MonacoMarker[]>`', 'The places the app marks. A function is followed; an array changed in place is read again on `refresh()`.'],
  ['checkProblems', '`Bind<boolean>`', 'Whether an error among the problems makes the field invalid. The default is `true`.'],
  ['problems', '`readonly MonacoProblem[]`', 'Every marker the text carries now. Empty before the engine is loaded. Not reactive.'],
  ['onProblemsChanged(e)', 'event', 'Occurs when the markers of the text change. `e`: `{ problems, errors, warnings, source }`.'],
];

const MARKER = [
  ['message', '`string`', '', 'What is wrong. Shown when the pointer rests on the place.'],
  ['severity', "`'error' | 'warning' | 'info' | 'hint'`", "`'error'`", 'How serious it is.'],
  ['startLineNumber', '`number`', '', 'The first line, counted from 1. A line past the end of the text is the last line.'],
  ['startColumn', '`number`', '`1`', 'The first column, counted from 1.'],
  ['endLineNumber', '`number`', 'the first line', 'The last line.'],
  ['endColumn', '`number`', 'the end of the last line', 'The column after the last character.'],
  ['source', '`string`', '—', 'Who says so, shown with the message.'],
  ['code', '`string`', '—', 'A code of the problem, shown with the message.'],
];

export default function ProblemsPage() {
  return (
    <>
      <p class="lead">
        <Rich text="A place in the text can carry a marker: an error, a warning or a note, underlined in the text and shown in the overview beside it. The app gives its own markers; the language services of the engine add theirs." />
      </p>

      <Section anchor="markers" title="Markers and problems">
        <p>
          <Rich text="`markers` takes the places the app marks: what the server answered, a check of the app's own. `problems` gives every marker the text carries now, the app's own and the ones a language service found, and `onProblemsChanged` tells when they change. A problem's `owner` is `field` for the markers given, and the engine's name of the service for the others." />
        </p>
        <Example title="The server's answer beside the engine's own" code={problemsSource}>
          <Problems />
        </Example>
      </Section>

      <Section anchor="validation" title="Errors and validation">
        <p>
          <Rich text="An error among the problems makes the field invalid, with the error's own message: `validate()` fails, and so does a `ValidationGroup` the field is in. This holds for the markers given and for what a language service found; warnings and notes do not count. A field that was validated follows its problems from then on: it checks itself again when they change. `checkProblems` set to `false` leaves the problems out of the validation." />
        </p>
        <p>
          <Rich text="A language service answers a little after the text changes: about half a second for the engine's own. A validation asked for inside that time waits for the answer, up to 750 ms from the change. A text no service looks at is not waited for." />
        </p>
        <Example title="A text that must be valid JSON" code={invalidSource}>
          <Invalid />
        </Example>
      </Section>

      <Section anchor="api" title="API">
        <h3>
          <Rich text="Members" />
        </h3>
        <ApiTable head={['Member', 'Type', 'Description']} rows={MEMBERS} />
        <h3>MonacoMarker</h3>
        <ApiTable head={['Field', 'Type', 'Default', 'Description']} rows={MARKER} />
        <p>
          <Rich text="A `MonacoProblem` has the same fields, all of them filled in, and `owner`." />
        </p>
      </Section>
    </>
  );
}
