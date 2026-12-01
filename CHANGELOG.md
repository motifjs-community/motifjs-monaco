# Changelog

All notable changes to this package are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

Needs `@motifx/core` 1.2.0-rc.31, `@motifx-community/ui` 0.1.0-beta.23 and `monaco-editor` 0.58.

### Added

- `MonacoEditor`: the Monaco editor as a field of the kit. The value is the text, bound in both directions with
  `x-model`; `language` and `height`; the label, help line, read-only state and validation of every field.
- `setMonacoLoader` and `loadMonaco`: the engine is loaded when the first editor is shown, and how it is loaded can be
  replaced.
- The engine's options: `placeholder`, `lineNumbers`, `minimap`, `wordWrap` and `tabSize` as props, every other one
  through `editorOptions`. Each takes a value or a function.
- `onEditorCreated`, `whenReady()`, `editor` and `monaco`: the engine's editor and API, from the moment the editor is
  created.
- `format()`, `insertText()`, `selectAll()`, `undo()`, `redo()` and `runAction()`.
- A disabled editor takes no typing and no Tab stop, also when a container that holds it is disabled; `tabStop`;
  `focused`; the engine's text area says when the field is required.
- `markers`: places in the text the app marks as errors, warnings or notes. `problems` and `onProblemsChanged`: every
  marker the text carries, the ones the engine's language services found as well.
- `path` and `closePath()`: one editor for several documents. Each path is a text of its own, with its undo history
  and the place the user was in it; the engine tells the language from the path.
- `MonacoField`: the base of the fields of this package.
- `MonacoDiffEditor`: two texts and what differs between them. `original` is the text compared with, the value is the
  changed text; `sideBySide`, `originalLabel`, `onDiffUpdated`, `changeCount`, `goToNextChange()` and
  `goToPreviousChange()`.
