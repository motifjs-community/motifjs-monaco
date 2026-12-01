import { Code } from '../../shared/Code';
import { Rich } from '../../shared/Rich';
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
        <Rich text="The Monaco code editor for MotifJS, as a field of `@motifx-community/ui`: it is labelled, bound, validated and laid out like every other editor of the kit." />
      </p>

      <Section anchor="install" title="Install">
        <p>
          <Rich text="The kit and the editor engine are peer dependencies: the app holds one copy of each, and chooses the version of the engine." />
        </p>
        <Code code={INSTALL} />
        <p>
          <Rich text="The styles of the package come after the kit's:" />
        </p>
        <Code code={STYLES} />
      </Section>

      <Section anchor="workers" title="Workers">
        <p>
          <Rich text="The engine does its heavy work in web workers, which the app hands over once, before the first editor is shown. With Vite, a `?worker` import is the worker's constructor:" />
        </p>
        <Code code={workersSource} />
        <p>
          <Rich text="Call `provideMonacoWorkers()` where the app starts." />
        </p>
      </Section>

      <Section anchor="first-editor" title="A first editor">
        <Code code={FIRST} />
        <p>
          <Rich text="The [MonacoEditor](/monaco-editor) page shows it live, with its props, properties, methods and events." />
        </p>
      </Section>

      <Section anchor="loading" title="Loading the engine">
        <p>
          <Rich text="The engine is loaded when the first editor is shown, in a part of its own, and every editor shares it. By default that is the whole `monaco-editor` module, with every language it ships. `setMonacoLoader` replaces how it is loaded:" />
        </p>
        <Code code={LOADER} />
        <p>
          <Rich text="The engine also reads its own texts, such as its menus and its find box, once, as it loads: they come up in the language of the page at that moment, and a language chosen later shows after the page is loaded again." />
        </p>
      </Section>
    </>
  );
}
