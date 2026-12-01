import type { MonacoApi } from '../../src/monaco/monaco-api';
import { FakeEditor } from './FakeEditor';
import type { FakeModel } from './FakeModel';

/** A stand-in for the engine: jsdom cannot run the real one, which is checked in a browser (e2e). */
export class FakeMonaco {
  readonly editors: FakeEditor[] = [];

  readonly editor = {
    create: (element: HTMLElement, options?: Record<string, unknown>): FakeEditor => {
      const editor = new FakeEditor(element, options ?? {});
      this.editors.push(editor);
      return editor;
    },
    setModelLanguage: (model: FakeModel, language: string): void => {
      model.language = language;
    },
  };

  /** This stand-in, typed as the module a loader gives. */
  get api(): MonacoApi {
    return this as unknown as MonacoApi;
  }

  get last(): FakeEditor {
    return this.editors[this.editors.length - 1];
  }
}
