import type { Bind } from '@motifx/core';
import type { FieldProps } from '@motifx-community/ui';

/**
 * Props of `MonacoEditor`: the shared `FieldProps<string>` plus its own. The value is the text of the editor.
 * Each prop is also a settable, reactive property.
 */
export interface MonacoEditorProps extends FieldProps<string> {
  /** The language of the text, an id the engine knows: `'typescript'`, `'json'`, `'sql'` … The default is `'plaintext'`. */
  language?: Bind<string>;
  /** The height of the editor, as a CSS length. The default comes from the styles. */
  height?: Bind<string>;
}
