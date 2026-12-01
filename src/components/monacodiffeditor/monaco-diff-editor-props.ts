import type { Bind } from '@motifx/core';
import type { MonacoDiffEditorOptions } from '../../monaco/monaco-diff-editor-options';
import type { StandaloneDiffEditor } from '../../monaco/standalone-diff-editor';
import type { MonacoFieldProps } from '../monacofield/monaco-field-props';
import type { DiffUpdatedEventArgs } from './diff-updated-event-args';

/**
 * Props of `MonacoDiffEditor`: the shared `MonacoFieldProps` plus its own. The value is the changed text, which the
 * user edits; `original` is the text it is compared with. Each prop is also a settable, reactive property.
 */
export interface MonacoDiffEditorProps extends MonacoFieldProps<StandaloneDiffEditor, MonacoDiffEditorOptions> {
  /** The text the value is compared with. The user cannot change it. */
  original?: Bind<string>;
  /** The name of the original text for screen readers, which tells it from the changed one. The default is the label. */
  originalLabel?: Bind<string>;
  /** The language of both texts, an id the engine knows. The default is `'plaintext'`. */
  language?: Bind<string>;
  /** `true` shows the two texts beside each other, `false` one text with the changes in it. The default is the engine's. */
  sideBySide?: Bind<boolean>;
  onDiffUpdated?: (e: DiffUpdatedEventArgs) => void;
}
