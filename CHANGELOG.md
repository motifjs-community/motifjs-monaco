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
