import type { ComponentBase } from '@motifx/core';
import type { MonacoApi } from '../../monaco/monaco-api';

export interface EditorCreatedEventArgs<TEditor> {
  /** The engine's editor, just created. */
  editor: TEditor;
  /** The engine's API, as it was loaded. */
  monaco: MonacoApi;
  source: ComponentBase;
}
