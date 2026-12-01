import type { editor } from 'monaco-editor';

/** The engine's options for an editor of two texts, as its `updateOptions` takes them, and the options of the texts themselves. */
export type MonacoDiffEditorOptions = editor.IDiffEditorOptions & editor.IGlobalEditorOptions;
