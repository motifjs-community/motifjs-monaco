import type { Bind } from '@motifx/core';
import type { MonacoEditorOptions } from '../../monaco/monaco-editor-options';
import type { StandaloneEditor } from '../../monaco/standalone-editor';
import type { MonacoFieldProps } from '../monacofield/monaco-field-props';

/**
 * Props of `MonacoEditor`: the shared `MonacoFieldProps` plus its own. The value is the text of the editor.
 * Each prop is also a settable, reactive property.
 */
export interface MonacoEditorProps extends MonacoFieldProps<StandaloneEditor, MonacoEditorOptions> {
  /** The language of the text, an id the engine knows: `'typescript'`, `'json'`, `'sql'` … The default is `'plaintext'`. */
  language?: Bind<string>;
  /**
   * The path of the text, for an editor that shows one document of several: `'src/orders.ts'`. Each path is a text
   * of its own in the engine, with its own undo history and the place the user was in it; without `language`, the
   * engine tells the language from the path.
   */
  path?: Bind<string>;
}
