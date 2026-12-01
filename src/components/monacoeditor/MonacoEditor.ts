import type { Bind, IBaseProp } from '@motifx/core';
import { engineTheme } from '../../monaco/engine-theme';
import type { MonacoApi } from '../../monaco/monaco-api';
import type { MonacoEditorOptions } from '../../monaco/monaco-editor-options';
import type { StandaloneEditor } from '../../monaco/standalone-editor';
import { MonacoField } from '../monacofield/MonacoField';
import type { MonacoEditorProps } from './monaco-editor-props';

const PARTS = Symbol('mx.monaco-editor');

interface Parts {
  /** A value is being written into the editor: the change it reports is not the user's. */
  writing: boolean;
}

/**
 * A code editor as a field: the Monaco editor in the box, with the label, the line for help or an error and the
 * validation every field has. The value is the text, and `x-model` provides two-way binding. The engine is loaded
 * when the first editor is shown.
 *
 * @example
 * <MonacoEditor label="Query" language="sql" height="16rem" x-model={() => this.state.query} />
 *
 * const script = new MonacoEditor({ label: 'Script', language: 'typescript' });
 * this.panel.controls.add(script);
 * script.value = 'export const answer = 42;';
 */
export class MonacoEditor extends MonacoField<StandaloneEditor, MonacoEditorOptions, MonacoEditorProps> {
  constructor(props?: IBaseProp<MonacoEditorProps>) {
    super(props);
    const own = (this.props ?? {}) as MonacoEditorProps;
    this.class.add('mx-monaco-editor');
    this.observeProperty<string | undefined>('language', (language) => this.renderLanguage(language));
    if (own.language !== undefined) this.bindProperty('language', own.language);
  }

  get language(): string {
    return this.getProperty<string | undefined>('language') ?? 'plaintext';
  }
  set language(value: Bind<string>) {
    this.assignProperty('language', value);
  }

  protected override createEngine(monaco: MonacoApi, host: HTMLElement, options: MonacoEditorOptions): StandaloneEditor {
    const parts = this.editorParts;
    const editor = monaco.editor.create(host, {
      ...options,
      value: this.peekValue(),
      language: this.peekProperty<string>('language') ?? 'plaintext',
      theme: engineTheme(),
    });
    editor.onDidChangeModelContent(() => {
      if (!parts.writing) this.commit(editor.getValue());
    });
    return editor;
  }

  protected override updateEngine(editor: StandaloneEditor, options: MonacoEditorOptions): void {
    editor.updateOptions(options);
  }

  protected override disposeEngine(editor: StandaloneEditor): void {
    const model = editor.getModel();
    editor.dispose();
    if (model && !model.isDisposed()) model.dispose();
  }

  protected override textEditorOf(editor: StandaloneEditor): StandaloneEditor {
    return editor;
  }

  protected override renderValue(value: string): void {
    const parts = this.editorParts;
    const model = this.editor?.getModel();
    if (!model || model.getValue() === value) return;
    parts.writing = true;
    try {
      // Written as an edit of its own, so the user's undo history stays and one undo takes back this write alone.
      model.pushStackElement();
      model.pushEditOperations([], [{ range: model.getFullModelRange(), text: value }], () => null);
      model.pushStackElement();
    } finally {
      parts.writing = false;
    }
  }

  private get editorParts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    return (self[PARTS] ??= { writing: false });
  }

  private renderLanguage(language: string | undefined): void {
    const model = this.editor?.getModel();
    if (model) this.monaco?.editor.setModelLanguage(model, language || 'plaintext');
  }
}
