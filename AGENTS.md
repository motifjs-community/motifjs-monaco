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
- **The workers have an entry of their own** (`@motifx-community/monaco/workers`: `src/workers.js` and the small files
  of `src/workers/`), which hands them to the engine (`MonacoEnvironment.getWorker`) when the app calls
  `provideMonacoWorkers()`. It is plain JavaScript that `scripts/build-workers.mjs` copies into `dist` as written: it
  must not go through the library build, which would bundle the engine's workers into the package. Each worker is
  reached by a relative address (`new URL('./workers/x.worker.js', import.meta.url)`), the one form a bundler follows
  inside a dependency both in its dev server and in its build; the engine's own file is a plain import in the small
  file. The small files keep the names the engine gives its worker files, so a bundler makes each worker once, and
  none starts with a byte order mark (a dev server would not rewrite its import). `sideEffects` in `package.json`
  names them. `apps/docs/app/monaco-workers.ts` is no longer used by the docs app: the Home page shows it as the
  setup an app writes when it wants its own.
- **The label never floats.** The engine fills the box, so there is no line of text for a label to rest in: a design
  language that floats the labels of its fields would draw this one over the first lines of the text.
  `monacoeditor/monacoeditor.css` sets the kit's token for a field's default mode (`--mx-field-label-mode: top`) on
  the field, and keeps a label asked to float (`labelMode`) above the box. `e2e/checks/75-label.mjs` checks both.
- **The options go to the engine as one object the field builds** (`MonacoField.engineOptions()`): the developer's
  `editorOptions`, then the props given, then what the field decides itself (`readOnly`, `domReadOnly`, `tabIndex`,
  `ariaLabel`, `ariaRequired`). A prop not given writes nothing: the engine's default stays. Every property that
  changes one of them calls `applyOptions()`; the engine compares.
- **Whether the field can be used is told by the kit, never followed.** `Control.isEnabledChanged` is called for the
  field's own `enabled` and for a container's: there the options are handed over again (`isEnabled` read untracked)
  and the host is marked `aria-disabled`. It can run from the constructor.
- **The engine's theme is made from the field's tokens.** `styles/tokens.css` declares the public tokens
  (`--mx-monaco-editor-*`, each from a design system token), `monacofield/monacofield.css` hands them to the field as
  registered colors (`@property`, so the browser gives each one computed, whatever form the token was written in),
  and the field reads them with the kit's `styleOf`: once before the editor is made, then in a `measure` round on
  every `onLookChange`, on a change of the system's theme and on `refresh()`. `monaco/look-theme.ts` turns what was
  read into a theme (`inherit: false`: no color of the engine's built-in themes reaches the text) and sets it. No
  color is written in TS, and nothing is read from the engine's own elements.
- **The engine has one theme for the whole page.** The look read last is the one every editor shows; a theme is
  defined once per look (`showLook`). The `theme` prop names a theme of the engine to show instead.
- **A new color is a token first.** Add it to `tokens.css`, to `monacofield.css` (the `@property` and the slot), to
  `LOOK_COLORS` in `monaco/editor-look.ts` and to the map in `look-theme.ts`, and to the table on the Theme page.
  Text on a changed line of a diff keeps its contrast because the line's ground is faint and the changed characters
  are underlined, not filled: measure with `npm run e2e` (axe, light and dark) before changing either.
- **An error in the text fails the field** (`builtInRules()`), with the error's message. The language services answer
  about half a second after a change and tell nothing when they find nothing new, so the check waits for their
  answer up to `SETTLE` after the last change, and only for a text a service looks at. A validation that waits reads
  the problems itself: starting another one from the marker event would end first and let the waiting one answer
  with the old result (`checking`). Once validated, the field validates again when its problems change.
- **The engine reads its own texts as it loads** (`monaco/engine-language.ts`): the language is the kit's
  `uiLocale.locale` at that moment, and a later change shows after the page is loaded again.
- **Tests of the community packages run through Vite** (`test.server.deps.inline`): the design system's build imports
  its files without extensions, which Node alone cannot load.
- **CSS sits in `@layer mx.components`**: the tokens, the slots of the field and the layout. The app imports it
  after the kit's styles. Stylelint takes no literal color: a value is a token.

## Where to look

- `src/components/monacofield/` — `MonacoField`, the base: the host part, loading, the options, the look and the
  theme, the problems in the validation, the methods, dispose; `monacofield.css`, the slots of the tokens.
- `src/components/monacoeditor/` — `MonacoEditor`, its props, its test, and the CSS of the fields.
- `src/components/monacodiffeditor/` — `MonacoDiffEditor`: it makes the two texts itself and disposes them, since
  the engine's editor of two texts leaves them to whoever made them.
- `src/monaco/` — the engine's side: `load-monaco.ts` (the shared, replaceable loader), `engine-language.ts`,
  `editor-look.ts` and `look-theme.ts` (the look read and the theme made from it), `color.ts`, the types.
- `src/styles/` — `tokens.css` (the public tokens) and `index.css`, the list the build assembles.
- `tests/fakes/` — the stand-in engine; `tests/helpers.ts` — `mountHost`, `settled`, `trackComponents`.
- `apps/docs/` — the docs site: `main.tsx`, `app/routes.ts`, `app/pages.ts`, `layout/DocsLayout.tsx`,
  `pages/<id>/<Name>Page.tsx`, `shared/`.
- `e2e/docs-smoke.mjs` — axe on every page, then every `e2e/checks/NN-<page>.mjs`; `e2e/editor.mjs` reads and
  types into an editor. The engine draws a change with a later frame: wait for the text (`becomes`, `shows`) before
  comparing it, and count the checks that ran, not only the ones that failed.
