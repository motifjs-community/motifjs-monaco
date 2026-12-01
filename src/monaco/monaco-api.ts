/**
 * The engine's API: `editor`, `languages`, `Uri`, `KeyMod`, `KeyCode`, `Range` and the rest of what its
 * editor-only entry gives. The whole `monaco-editor` module gives the same and more.
 */
export type MonacoApi = typeof import('monaco-editor/editor');
