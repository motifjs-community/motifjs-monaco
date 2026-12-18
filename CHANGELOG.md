# Changelog

All notable changes to this package are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0-beta.1] - 2026-12-18

Needs `@motifx/core` 2.0.0, `@motifx-community/ui` 0.1.0-beta.29, `@motifx-community/design-system` 0.1.0-beta.4
and `monaco-editor` 0.58.

### Changed

- Needs `@motifx/core` 2.0.0 and `@motifx-community/ui` 0.1.0-beta.29.

## [0.1.0-beta.0] - 2026-12-02

The first release. Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/ui` 0.1.0-beta.24, `@motifx-community/design-system` 0.1.0-beta.4
and `monaco-editor` 0.58.

### Added

- `MonacoEditor`: the Monaco editor as a field of the kit. The value is the text, bound in both directions with
  `x-model`; `language` and `height`; the label, help line, read-only state and validation of every field.
- `setMonacoLoader` and `loadMonaco`: the engine is loaded when the first editor is shown, and how it is loaded can be
  replaced.
- `provideMonacoWorkers()` from `@motifx-community/monaco/workers`: hands the engine its workers (the editor's own
  and those of JSON, CSS, HTML, TypeScript and JavaScript), so an app writes no worker setup of its own. The app's
  bundler builds them with the app.
- The engine's options: `placeholder`, `lineNumbers`, `minimap`, `wordWrap` and `tabSize` as props, every other one
  through `editorOptions`. Each takes a value or a function.
- `onEditorCreated`, `whenReady()`, `editor` and `monaco`: the engine's editor and API, from the moment the editor is
  created.
- `format()`, `insertText()`, `selectAll()`, `undo()`, `redo()` and `runAction()`.
- A disabled editor takes no typing and no Tab stop, is drawn dimmed and says so to screen readers; a container that
  is disabled disables the editors in it at once. `tabStop`; `focused`; `visible`; the engine's text area says when
  the field is required.
- The label stays above the box in a design language that floats the labels of its fields, and when it is asked to
  float: the engine fills the box, and a floating label would lie over the first lines of the text.
- The theme: the engine draws with a theme the field makes from the look of the place it stands in, and makes again
  when the design language, the theme or the density changes, or the system's theme does. Every color is a token
  (`--mx-monaco-editor-*`, each from a design system token), and so are the font and the height; the colors of the
  text follow the kit's own text pieces. `theme` names a theme of the engine to show instead; `refresh()` reads the
  tokens again.
- An error in the text makes the field invalid, with the error's own message: one of `markers`, or one a language
  service of the engine found. A field that was validated checks itself again when its problems change.
  `checkProblems` set to `false` leaves the problems out.
- The engine's own texts (menus, commands, the find box) are in the language the kit shows when the engine is
  loaded, for the thirteen languages the engine has.
- `markers`: places in the text the app marks as errors, warnings or notes. `problems` and `onProblemsChanged`: every
  marker the text carries, the ones the engine's language services found as well.
- `path` and `closePath()`: one editor for several documents. Each path is a text of its own, with its undo history
  and the place the user was in it; the engine tells the language from the path.
- `MonacoField`: the base of the fields of this package.
- `MonacoDiffEditor`: two texts and what differs between them. `original` is the text compared with, the value is the
  changed text; `sideBySide`, `originalLabel`, `onDiffUpdated`, `changeCount`, `goToNextChange()` and
  `goToPreviousChange()`.
