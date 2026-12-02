# Getting started

> `@motifx-community/monaco` is a **preview** (`beta`): the Monaco code editor for MotifJS, as a field of
> `@motifx-community/ui`. Its API may still change before 1.0.

## Install

The kit and the editor engine are peer dependencies: the app holds one copy of each, and chooses the version of the
engine.

```sh
npm i @motifx/core@next @motifx-community/ui@beta @motifx-community/monaco monaco-editor
npm i -D @motifx/compiler@next
```

The styles of the package come after the kit's:

```ts
import '@motifx-community/ui/styles.css';
import '@motifx-community/monaco/styles.css';
```

## Workers

The engine does its heavy work in web workers: comparing two texts, finding links, the language services. The package
hands them to the engine: call `provideMonacoWorkers()` once where the app starts, before the first editor is shown.

```ts
import { provideMonacoWorkers } from '@motifx-community/monaco/workers';

provideMonacoWorkers();
```

The app's bundler builds the workers with the app, each of them once; with Vite there is nothing to set up. An app
that wants fewer workers, or starts them another way, hands them to the engine itself instead:

```ts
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

`MonacoEditor` extends the kit's `Field<string>`: the label, the box, the line under it, the value, `x-model` and
validation are the kit's; the engine draws the text inside. Every prop takes a value or a function (`Bind<T>`), and a
function is followed: the editor changes when the state does. The editor is also an object: create it with `new`,
add it to a container and set its properties.

## Loading the engine

The engine is loaded when the first editor is shown, in a part of its own, and every editor shares it. By default
that is the whole `monaco-editor` module; `setMonacoLoader` replaces how it is loaded:

```ts
import { setMonacoLoader } from '@motifx-community/monaco';

// The editor API alone: a language the app has not registered itself is shown as plain text.
setMonacoLoader(() => import('monaco-editor/editor'));
```

The engine reads its own texts (menus, the find box) once, as it loads, from the kit's `uiLocale` at that moment:
set the app's language before the first editor is shown.

Each page in `docs/` shows one part of the package: binding, documents, the editor of two texts, options, commands,
markers and problems, and the theme made from the design system's tokens.
