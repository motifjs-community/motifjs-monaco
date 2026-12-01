import type { Bind } from '@motifx/core';
import type { FieldProps } from '@motifx-community/ui';
import type { EditorCreatedEventArgs } from './editor-created-event-args';

/**
 * Props the fields of this package share: the kit's `FieldProps<string>` plus what goes to the engine.
 * Each prop is also a settable, reactive property.
 */
export interface MonacoFieldProps<TEditor, TOptions> extends FieldProps<string> {
  /** The height of the editor, as a CSS length. The default comes from the styles. */
  height?: Bind<string>;
  /** Shown while the editor is empty. */
  placeholder?: Bind<string>;
  /** Shows the line numbers. The default is the engine's. */
  lineNumbers?: Bind<boolean>;
  /** Shows the small map of the text beside it. The default is the engine's. */
  minimap?: Bind<boolean>;
  /** Wraps lines that do not fit. The default is the engine's. */
  wordWrap?: Bind<boolean>;
  /** The width of a tab, in spaces. The default is the engine's. */
  tabSize?: Bind<number>;
  /**
   * Any other option of the engine. What the field decides itself wins over it: the value, the language,
   * `readOnly`, the name for screen readers, the Tab stop, and the props above when they are given.
   */
  editorOptions?: Bind<TOptions>;
  onEditorCreated?: (e: EditorCreatedEventArgs<TEditor>) => void;
}
