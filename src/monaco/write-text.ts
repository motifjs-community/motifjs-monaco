import type { editor } from 'monaco-editor';

/**
 * Writes `text` into the model as one edit of its own: the user's undo history stays, and one undo takes back
 * this write alone. Nothing when the model already holds the text. Returns whether it wrote.
 */
export function writeText(model: editor.ITextModel, text: string): boolean {
  if (model.getValue() === text) return false;
  model.pushStackElement();
  model.pushEditOperations([], [{ range: model.getFullModelRange(), text }], () => null);
  model.pushStackElement();
  return true;
}
