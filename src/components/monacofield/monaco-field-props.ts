import type { Bind } from '@motifx/core';
import type { FieldProps } from '@motifx-community/ui';
import type { MonacoMarker } from '../../monaco/monaco-marker';
import type { EditorCreatedEventArgs } from './editor-created-event-args';
import type { ProblemsChangedEventArgs } from './problems-changed-event-args';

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
  /** Places in the text to mark as errors, warnings or notes: what the server found, a check of the app's own. */
  markers?: Bind<readonly MonacoMarker[]>;
  /**
   * An error in the text makes the field invalid, with the error's message: one of `markers`, or one a language
   * service of the engine found. `false` leaves the problems out of the validation. The default is `true`.
   */
  checkProblems?: Bind<boolean>;
  /**
   * The name of a theme of the engine to show instead of the one the field makes from the look: a built-in one
   * (`'vs-dark'`) or one defined with the engine's `defineTheme`. The engine has one theme for the whole page.
   */
  theme?: Bind<string | undefined>;
  onEditorCreated?: (e: EditorCreatedEventArgs<TEditor>) => void;
  onProblemsChanged?: (e: ProblemsChangedEventArgs) => void;
}
