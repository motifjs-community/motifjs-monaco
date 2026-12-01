import { Code } from '../../shared/Code';
import { Section } from '../../shared/Section';
import workersSource from '../../app/monaco-workers.ts?raw';

const INSTALL = 'npm i @motifx/core @motifx-community/ui @motifx-community/monaco monaco-editor';

const STYLES = `
import '@motifx-community/ui/styles.css';
import '@motifx-community/monaco/styles.css';
`;

const FIRST = `
import { Component, reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';

export class QueryPage extends Component<HTMLDivElement> {
  state = reactive({ query: 'select 1' });

  view() {
    return <MonacoEditor label="Query" language="sql" x-model={() => this.state.query} />;
  }
}
`;

const LOADER = `
import { setMonacoLoader } from '@motifx-community/monaco';

// The editor API alone: a language the app has not registered itself is shown as plain text.
setMonacoLoader(() => import('monaco-editor/editor'));
`;

export default function HomePage() {
  return (
    <>
      <p class="lead">
        The Monaco code editor for MotifJS, as a field of <code>@motifx-community/ui</code>: it is labelled, bound, validated and laid out like every
        other editor of the kit.
      </p>

      <Section anchor="install" title="Install">
        <p>
          The kit and the editor engine are peer dependencies: the app holds one copy of each, and chooses the version of the engine.
        </p>
        <Code code={INSTALL} />
        <p>The styles of the package come after the kit's:</p>
        <Code code={STYLES} />
      </Section>

      <Section anchor="workers" title="Workers">
        <p>
          The engine does its heavy work in web workers, which the app hands over once, before the first editor is shown. With Vite, a{' '}
          <code>?worker</code> import is the worker's constructor:
        </p>
        <Code code={workersSource} />
        <p>
          Call <code>provideMonacoWorkers()</code> where the app starts.
        </p>
      </Section>

      <Section anchor="first-editor" title="A first editor">
        <Code code={FIRST} />
        <p>
          The <a rel="router" href="/monaco-editor">MonacoEditor</a> page shows it live, with its props, properties, methods and events.
        </p>
      </Section>

      <Section anchor="loading" title="Loading the engine">
        <p>
          The engine is loaded when the first editor is shown, in a part of its own, and every editor shares it. By default that is the whole{' '}
          <code>monaco-editor</code> module, with every language it ships. <code>setMonacoLoader</code> replaces how it is loaded:
        </p>
        <Code code={LOADER} />
      </Section>
    </>
  );
}
