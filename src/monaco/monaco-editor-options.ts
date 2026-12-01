import type { editor } from 'monaco-editor';

/** The engine's options for an editor, as its `updateOptions` takes them. */
export type MonacoEditorOptions = editor.IEditorOptions & editor.IGlobalEditorOptions;
