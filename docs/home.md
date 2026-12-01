# @motifx-community/monaco

> @motifx-community/monaco 0.0.0

The Monaco code editor for MotifJS, as a field of `@motifx-community/ui`: it is labelled, bound, validated and laid out like every other editor of the kit.

## Install

The kit and the editor engine are peer dependencies: the app holds one copy of each, and chooses the version of the engine.

```tsx
npm i @motifx/core @motifx-community/ui @motifx-community/monaco monaco-editor
```

The styles of the package come after the kit's:

```tsx
import '@motifx-community/ui/styles.css';
import '@motifx-community/monaco/styles.css';
```

## Workers

The engine does its heavy work in web workers, which the app hands over once, before the first editor is shown. With Vite, a `?worker` import is the worker's constructor:

```tsx
// The engine does its heavy work (comparing texts, finding links, the language services) in workers,
// and the app hands them over. With Vite, a `?worker` import is the worker's constructor.
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import CssWorker from 'monaco-editor/languages/features/css/css.worker.js?worker';
import HtmlWorker from 'monaco-editor/languages/features/html/html.worker.js?worker';
import JsonWorker from 'monaco-editor/languages/features/json/json.worker.js?worker';
import TsWorker from 'monaco-editor/languages/features/typescript/ts.worker.js?worker';

/** Tells the engine how to start its workers. Call it once, before the first editor is shown. */
export function provideMonacoWorkers(): void {
  self.MonacoEnvironment = {
    getWorker(_id, label) {
      if (label === 'json') return new JsonWorker();
      if (label === 'css' || label === 'scss' || label === 'less') return new CssWorker();
      if (label === 'html' || label === 'handlebars' || label === 'razor') return new HtmlWorker();
      if (label === 'typescript' || label === 'javascript') return new TsWorker();
      return new EditorWorker();
    },
  };
}
```

Call `provideMonacoWorkers()` where the app starts.

## A first editor

```tsx
import { Component, reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';

export class QueryPage extends Component<HTMLDivElement> {
  state = reactive({ query: 'select 1' });

  view() {
    return <MonacoEditor label="Query" language="sql" x-model={() => this.state.query} />;
  }
}
```

The [MonacoEditor](monaco-editor.md) page shows it live, with its props, properties, methods and events.

## Loading the engine

The engine is loaded when the first editor is shown, in a part of its own, and every editor shares it. By default that is the whole `monaco-editor` module, with every language it ships. `setMonacoLoader` replaces how it is loaded:

```tsx
import { setMonacoLoader } from '@motifx-community/monaco';

// The editor API alone: a language the app has not registered itself is shown as plain text.
setMonacoLoader(() => import('monaco-editor/editor'));
```

The engine also reads its own texts, such as its menus and its find box, once, as it loads: they come up in the language of the page at that moment, and a language chosen later shows after the page is loaded again.
