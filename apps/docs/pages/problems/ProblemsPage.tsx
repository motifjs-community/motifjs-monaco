import { ApiTable } from '../../shared/ApiTable';
import { Example } from '../../shared/Example';
import { Section } from '../../shared/Section';
import Problems from './examples/Problems';
import problemsSource from './examples/Problems.tsx?raw';

const MEMBERS = [
  ['markers', 'Bind<readonly MonacoMarker[]>', 'The places the app marks. A function is followed; an array changed in place is read again on refresh().'],
  ['problems', 'readonly MonacoProblem[]', 'Every marker the text carries now. Empty before the engine is loaded. Not reactive.'],
  ['onProblemsChanged(e)', 'event', 'Occurs when the markers of the text change. e: { problems, errors, warnings, source }.'],
];

const MARKER = [
  ['message', 'string', '', 'What is wrong. Shown when the pointer rests on the place.'],
  ['severity', "'error' | 'warning' | 'info' | 'hint'", "'error'", 'How serious it is.'],
  ['startLineNumber', 'number', '', 'The first line, counted from 1. A line past the end of the text is the last line.'],
  ['startColumn', 'number', '1', 'The first column, counted from 1.'],
  ['endLineNumber', 'number', 'the first line', 'The last line.'],
  ['endColumn', 'number', 'the end of the last line', 'The column after the last character.'],
  ['source', 'string', '—', 'Who says so, shown with the message.'],
  ['code', 'string', '—', 'A code of the problem, shown with the message.'],
];

export default function ProblemsPage() {
  return (
    <>
      <p class="lead">
        A place in the text can carry a marker: an error, a warning or a note, underlined in the text and shown in the overview beside it. The app
        gives its own markers; the language services of the engine add theirs.
      </p>

      <Section anchor="markers" title="Markers and problems">
        <p>
          <code>markers</code> takes the places the app marks: what the server answered, a check of the app's own. <code>problems</code> gives every
          marker the text carries now, the app's own and the ones a language service found, and <code>onProblemsChanged</code> tells when they
          change. A problem's <code>owner</code> is <code>field</code> for the markers given, and the engine's name of the service for the others.
        </p>
        <p>Problems do not make the field invalid by themselves: whether one does is for a rule of the field to say.</p>
        <Example title="The server's answer beside the engine's own" code={problemsSource}>
          <Problems />
        </Example>
      </Section>

      <Section anchor="api" title="API">
        <h3>Members</h3>
        <ApiTable head={['Member', 'Type', 'Description']} rows={MEMBERS} />
        <h3>MonacoMarker</h3>
        <ApiTable head={['Field', 'Type', 'Default', 'Description']} rows={MARKER} />
        <p>
          A <code>MonacoProblem</code> has the same fields, all of them filled in, and <code>owner</code>.
        </p>
      </Section>
    </>
  );
}
