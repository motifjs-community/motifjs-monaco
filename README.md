# @motifx-community/monaco

[![npm](https://img.shields.io/npm/v/@motifx-community/monaco/beta?label=npm%20%40beta)](https://www.npmjs.com/package/@motifx-community/monaco)
[![CI](https://github.com/motifjs-community/motifjs-monaco/actions/workflows/ci.yml/badge.svg)](https://github.com/motifjs-community/motifjs-monaco/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

The Monaco code editor for **MotifJS** (`@motifx/core`), as a field of
[`@motifx-community/ui`](https://github.com/motifjs-community/motifjs-ui). `MonacoEditor` is labelled, bound, validated
and laid out like every other editor of the kit; the text inside is edited by the `monaco-editor` engine.

> **Preview** (`beta`): usable, and its API may still change before 1.0.

## Install

```sh
npm i @motifx/core@next @motifx-community/ui@beta @motifx-community/monaco monaco-editor
npm i -D @motifx/compiler@next
```

The kit and the editor engine are peer dependencies: the app holds one copy of each and chooses the version of the
engine. The styles of this package come after the kit's:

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

## Use

```tsx
import { Component, reactive } from '@motifx/core';
import { MonacoEditor } from '@motifx-community/monaco';

export class QueryPage extends Component<HTMLDivElement> {
  state = reactive({ query: 'select 1' });

  view() {
    return <MonacoEditor label="Query" language="sql" height="16rem" x-model={() => this.state.query} />;
  }
}
```

Or programmatically:

```ts
const script = new MonacoEditor({ label: 'Script', language: 'typescript' });
panel.controls.add(script);
script.value = 'export const answer = 42;';
```

## Concepts

**A field of the kit.** `MonacoEditor` extends the kit's `Field<string>`: `label`, `helpText`, `readOnly`, `required`,
`rules` and `validate()` work as they do for a `TextBox`.

**The value is the text.** `x-model` binds it in both directions. What the user types is written to the state as it is
typed; a text changed in the state is written into the editor as one edit of its own, so the user's undo history stays.

**Every prop takes a value or a function.** `language={() => state.language}` is followed; nothing is drawn again.

**The engine is loaded when the first editor is shown**, in a part of its own, and every editor shares it. By default
that is the whole `monaco-editor` module. `setMonacoLoader(() => import('monaco-editor/editor'))` loads the editor API
alone: a language the app has not registered itself is then shown as plain text. The engine's own texts (menus,
commands, the find box) are loaded in the language the kit shows at that moment.

**The look is the kit's.** The engine draws with a theme the field makes from tokens (`--mx-monaco-editor-*`), each
taken from the design system: the editor follows the design language, the theme and the density of the page, live.
Set a token on any element to change a color for the editors inside; `theme` names a theme of the engine instead.

**An error in the text fails the field.** A marker of error severity, the app's own or one a language service found,
makes the field invalid with the error's message. `checkProblems={false}` turns that off.

## API

| Export | Kind | Description |
| --- | --- | --- |
| `MonacoEditor` | class component | The editor as a field |
| `language`, `height`, `placeholder` | props | The language of the text, the height of the editor, the text shown while it is empty |
| `lineNumbers`, `minimap`, `wordWrap`, `tabSize` | props | The engine's options most forms change; not given, they are the engine's |
| `editorOptions` | prop | Any other option of the engine, a value or a function |
| `readOnly`, `enabled`, `visible`, `tabStop` | props | A disabled editor takes no typing and no Tab stop, also when its container is disabled |
| `theme` | prop | A theme of the engine to show instead of the one made from the look |
| `checkProblems` | prop | Whether an error in the text makes the field invalid; `true` unless given |
| `onEditorCreated` | event | Once, with the engine's editor and its API: the place to add actions, keys and providers |
| `editor`, `monaco`, `focused` | properties | The engine's editor and API (`null` until loaded); whether the text has focus |
| `format()`, `insertText()`, `selectAll()`, `undo()`, `redo()`, `runAction()`, `whenReady()` | methods | What an app's own toolbar calls |
| `path`, `closePath()` | prop, method | One editor for several documents: a text per path, each with its own undo history and place |
| `markers`, `problems`, `onProblemsChanged` | prop, property, event | The places the app marks as errors or warnings; every marker the text carries, the language services' too |
| `MonacoDiffEditor` | class component | Two texts and what differs between them: `original`, and the value the user edits |
| `originalLabel`, `sideBySide`, `onDiffUpdated`, `changeCount`, `goToNextChange()`, `goToPreviousChange()` | diff members | The name of the original text, the layout, the number of changes and moving between them |
| `MonacoField` | class | The base of the fields of this package |
| `setMonacoLoader(loader)` | function | Replaces how the engine is loaded |
| `loadMonaco()` | function | The engine, loaded on the first call |

## Develop

`npm install`, then `npm run dev` starts the docs site (a MotifJS app) on port 4600. `npm run check` runs the type check,
`motif-lint`, stylelint, the tests and both builds. `npm run e2e` checks the built docs in a real Chrome, with the real
engine. See [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE)
