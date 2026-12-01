# motifjs-monaco — agent notes

## What this is

The Monaco code editor for MotifJS (`@motifx/core`), published as `@motifx-community/monaco`. `MonacoEditor` is a field
of `@motifx-community/ui`: it extends the kit's `Field<string>`, so the label, the box, the line under it, the value,
`x-model` and validation are the kit's. This package adds the part the engine draws into and keeps the engine and the
field in step. The kit, core and `monaco-editor` are peer dependencies.

The rules of the kit apply here unchanged: read `motifjs-ui/AGENTS.md` first. Features are added as the project owner
specifies them; do not add scope on your own.

## Build / test / lint commands

- `npm test`: Vitest + jsdom, tests next to the source. jsdom cannot run the engine: the tests give the field a
  stand-in (`tests/fakes/`, through `setMonacoLoader`). Run it from PowerShell with the drive letter in upper case.
- `npm run typecheck` / `npm run lint:jsx` / `npm run lint:css`: `tsc --noEmit` / `motif-lint` / stylelint with the
  design system's shared config; 0 findings is the bar.
- `npm run build`: Vite library build → `.d.ts` → `scripts/build-css.mjs` (`dist/styles.css`).
- `npm run dev`: the docs site (`apps/docs`, one MotifJS app with the router) on port 4600. `npm run docs:build` builds it.
- `npm run e2e`: the built docs in a real Chrome with the real engine and axe (port 4610, `PORT` to change; `PW_CORE`
  gives the path of playwright-core). Not CI-gated. What the engine does is proven here, not in jsdom.
- `npm run check`: typecheck + lint + lint:css + test + build + docs build, in CI order.

## MotifJS ground rules (short)

- `view()` runs once; reactive reads must be fields (`{state.n}`) or getters (`{() => a + b}`).
- `class`/`onclick`, not `className`/`onClick`.
- `x-wait` keeps state; `{cond && <X/>}` rebuilds the component on every show.
- `ref` gives the component; the element is `ref.element`.
- External resources (timers, observers, third-party instances) go to `this.motif.setDisposable`.

Full rules: <https://motifjs.com/llms.txt>

## Project-specific pitfalls

- **The engine never enters the build of this package.** `monaco-editor` is external in `vite.config.ts` and reached
  only through `loadMonaco()`, a dynamic import the app's bundler splits off. Import its types with `import type`.
  A static import of the engine anywhere in `src/` puts megabytes in the first load of every app.
- **The host part is the only element handed to the engine.** `createControl()` gives a component; the engine draws
  into its element and owns everything inside. The package never reads or writes that inside: it talks to the engine
  through its API (`getModel`, `updateOptions`, `setModelLanguage`).
- **No class fields in a field of this package.** `Field` calls `createControl()`, `renderValue()` and
  `renderReadOnly()` from its constructor, before the subclass's fields exist. State lives on a lazily created
  symbol-keyed object (`fieldParts`, `editorParts`), as in the kit.
- **The value is written into the engine only when it differs**, as one edit between two undo stops
  (`pushStackElement`), and the change the engine then reports is not committed (`writing`). The user's typing goes
  through `commit()`, which stores, writes `x-model` and reports.
- **With a `path`, a value is not written at once.** A path and a value changed together reach the field one after
  the other, in either order: both wait for the end of the turn (`queueText`), then the text of the path is shown
  and the value goes into it. Written at once, the new document's text would land in the old one. What the user
  typed is not a value given (`committing`); when only the path changes, the field takes the document's text.
- **The editor is created in `onMounted`**, when the field is in a document: the engine measures its host. The load is
  awaited with `this.using`, so an engine that arrives after dispose makes no editor.
- **The engine's editor and its model are disposed with the field** (`motif.setDisposable`).
- **Workers are the app's to hand over** (`MonacoEnvironment.getWorker`). In this repository the docs app does it in
  `apps/docs/app/monaco-workers.ts`, through a function it calls: `sideEffects` in `package.json` drops a module
  imported only for its side effect.
- **The options go to the engine as one object the field builds** (`MonacoField.engineOptions()`): the developer's
  `editorOptions`, then the props given, then what the field decides itself (`readOnly`, `domReadOnly`, `tabIndex`,
  `ariaLabel`, `ariaRequired`). A prop not given writes nothing: the engine's default stays. Every property that
  changes one of them calls `applyOptions()`; the engine compares.
- **Whether the field can be used is read, never followed.** The kit tells a control only of its own `enabled`
  (`observeProperty`); a container disabled later is learned when focus arrives in the engine's text
  (`onDidFocusEditorText`), where `isEnabled` is read untracked and the options are handed over again.
- **The engine has one theme for the whole page.** Today it is chosen from the page's theme when an editor is created
  (`monaco/engine-theme.ts`); an editor already shown does not follow a later change.
- **Tests of the community packages run through Vite** (`test.server.deps.inline`): the design system's build imports
  its files without extensions, which Node alone cannot load.
- **CSS sits in `@layer mx.components`** and only lays out; the app imports it after the kit's styles.

## Where to look

- `src/components/monacofield/` — `MonacoField`, the base: the host part, loading, the options, the methods, dispose.
- `src/components/monacoeditor/` — `MonacoEditor`, its props, its test, and the CSS of the fields.
- `src/components/monacodiffeditor/` — `MonacoDiffEditor`: it makes the two texts itself and disposes them, since
  the engine's editor of two texts leaves them to whoever made them.
- `src/monaco/` — the engine's side: `load-monaco.ts` (the shared, replaceable loader), `engine-theme.ts`, the types.
- `tests/fakes/` — the stand-in engine; `tests/helpers.ts` — `mountHost`, `settled`, `trackComponents`.
- `apps/docs/` — the docs site: `main.tsx`, `app/routes.ts`, `app/pages.ts`, `layout/DocsLayout.tsx`,
  `pages/<id>/<Name>Page.tsx`, `shared/`.
- `e2e/docs-smoke.mjs` — axe on every page, then every `e2e/checks/NN-<page>.mjs`; `e2e/editor.mjs` reads and
  types into an editor. The engine draws a change with a later frame: wait for the text (`becomes`, `shows`) before
  comparing it, and count the checks that ran, not only the ones that failed.
