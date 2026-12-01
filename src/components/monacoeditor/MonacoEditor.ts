import { Component, errorHandler, type Bind, type ComponentBase, type IBaseProp } from '@motifx/core';
import { Field, parseAccessKey } from '@motifx-community/ui';
import { engineTheme } from '../../monaco/engine-theme';
import { loadMonaco } from '../../monaco/load-monaco';
import type { MonacoApi } from '../../monaco/monaco-api';
import type { StandaloneEditor } from '../../monaco/standalone-editor';
import type { MonacoEditorProps } from './monaco-editor-props';

const OWN = ['language', 'height'] as const;

const HEIGHT: string = '--_monaco-editor-height';

const PARTS = Symbol('mx.monaco-editor');

interface Parts {
  /** The part the engine draws into. */
  readonly host: Component<HTMLDivElement>;
  monaco: MonacoApi | null;
  editor: StandaloneEditor | null;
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
export class MonacoEditor extends Field<string, MonacoEditorProps> {
  constructor(props?: IBaseProp<MonacoEditorProps>) {
    super(props);
    const own = (this.props ?? {}) as MonacoEditorProps;
    this.class.add('mx-monaco-editor');
    // An editor takes the width of its place unless told otherwise.
    if (own.stretch === undefined) this.stretch = true;
    this.observeProperty<string | undefined>('text', (text) => this.renderName(text));
    this.observeProperty<string | undefined>('language', (language) => this.renderLanguage(language));
    this.observeProperty<string | undefined>('height', (height) => this.style({ [HEIGHT]: height ?? '' }));
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    this.motif.setDisposable(() => this.disposeEditor());
  }

  get language(): string {
    return this.getProperty<string | undefined>('language') ?? 'plaintext';
  }
  set language(value: Bind<string>) {
    this.assignProperty('language', value);
  }
  get height(): string {
    return this.getProperty<string | undefined>('height') ?? '';
  }
  set height(value: Bind<string>) {
    this.assignProperty('height', value);
  }

  /** The engine's editor, once the engine is loaded and the field is in the page; `null` before that and after dispose. */
  get editor(): StandaloneEditor | null {
    return this.editorParts.editor;
  }

  override focus(): boolean {
    const editor = this.editorParts.editor;
    if (!editor || !this.isEnabled) return false;
    editor.focus();
    return true;
  }

  override onMounted(): void {
    super.onMounted();
    this.using(
      loadMonaco(),
      (monaco) => this.createEditor(monaco),
      (reason) => errorHandler.report(reason instanceof Error ? reason : new Error(String(reason))),
    );
  }

  protected override createControl(): ComponentBase {
    return this.editorParts.host;
  }

  protected override renderValue(value: string): void {
    const parts = this.editorParts;
    const model = parts.editor?.getModel();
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

  protected override emptyValue(): string {
    return '';
  }

  protected override renderReadOnly(on: boolean): void {
    super.renderReadOnly(on);
    this.editorParts.editor?.updateOptions({ readOnly: on });
  }

  /** The host is a group the label names; the engine's own text area carries the editing semantics. */
  protected override get formRole(): boolean {
    return false;
  }

  private get editorParts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    return (self[PARTS] ??= this.createEditorParts());
  }

  private createEditorParts(): Parts {
    const host = new Component<HTMLDivElement>('div');
    host.class.add('mx-monaco-editor__host');
    host.attr.add({ role: 'group' });
    return { host, monaco: null, editor: null, writing: false };
  }

  private createEditor(monaco: MonacoApi): void {
    const parts = this.editorParts;
    const editor = monaco.editor.create(parts.host.element, {
      value: this.peekValue(),
      language: this.peekProperty<string>('language') ?? 'plaintext',
      readOnly: !!this.peekProperty<boolean>('readOnly'),
      ariaLabel: this.nameOf(this.peekProperty<string>('text')),
      theme: engineTheme(),
      automaticLayout: true,
    });
    parts.monaco = monaco;
    parts.editor = editor;
    editor.onDidChangeModelContent(() => {
      if (!parts.writing) this.commit(editor.getValue());
    });
  }

  private disposeEditor(): void {
    const parts = this.editorParts;
    const editor = parts.editor;
    if (!editor) return;
    parts.editor = null;
    const model = editor.getModel();
    editor.dispose();
    if (model && !model.isDisposed()) model.dispose();
  }

  private renderLanguage(language: string | undefined): void {
    const { monaco, editor } = this.editorParts;
    const model = editor?.getModel();
    if (monaco && model) monaco.editor.setModelLanguage(model, language || 'plaintext');
  }

  private renderName(text: string | undefined): void {
    this.editorParts.editor?.updateOptions({ ariaLabel: this.nameOf(text) });
  }

  /** The label without its access key mark; nothing for an empty label, so the engine keeps its own name. */
  private nameOf(text: string | undefined): string | undefined {
    return parseAccessKey(text ?? '').text || undefined;
  }
}
