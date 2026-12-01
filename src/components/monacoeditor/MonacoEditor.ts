import type { Bind, IBaseProp } from '@motifx/core';
import type { editor } from 'monaco-editor';
import { engineTheme } from '../../monaco/engine-theme';
import type { MonacoApi } from '../../monaco/monaco-api';
import type { MonacoEditorOptions } from '../../monaco/monaco-editor-options';
import type { StandaloneEditor } from '../../monaco/standalone-editor';
import { writeText } from '../../monaco/write-text';
import { MonacoField } from '../monacofield/MonacoField';
import type { MonacoEditorProps } from './monaco-editor-props';

const PARTS = Symbol('mx.monaco-editor');

type TextModel = editor.ITextModel;

/** A path that already names its scheme (`file:///…`, `inmemory://…`); a drive letter is not one. */
const ADDRESS = /^[a-z][a-z0-9+.-]+:/i;

interface Parts {
  /** A value is being written into the editor: the change it reports is not the user's. */
  writing: boolean;
  /** The texts this field made, by their address: disposed with the field. */
  readonly made: Map<string, TextModel>;
  /** Where the user was in each text with a path: caret, selection and scroll. */
  readonly views: Map<string, editor.ICodeEditorViewState | null>;
  /** A change of path or of value waits for the end of the turn, so the two are applied together. */
  queued: boolean;
  /** A value arrived in this turn: it goes into the text shown. Without one, a text just shown gives the field its value. */
  valueGiven: boolean;
  /** The editor was just made on a text with a path. */
  fresh: boolean;
  /** The user's change of the text shown is being stored. */
  committing: boolean;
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
    this.observeProperty<string | undefined>('language', () => this.renderLanguage());
    this.observeProperty<string | undefined>('path', () => this.queueText());
    if (own.language !== undefined) this.bindProperty('language', own.language);
    if (own.path !== undefined) this.bindProperty('path', own.path);
  }

  /** As set; `'plaintext'` when neither it nor a `path` with a known extension is given. */
  get language(): string {
    return this.getProperty<string | undefined>('language') ?? this.editor?.getModel()?.getLanguageId() ?? 'plaintext';
  }
  set language(value: Bind<string>) {
    this.assignProperty('language', value);
  }
  get path(): string | undefined {
    return this.getProperty<string | undefined>('path');
  }
  set path(value: Bind<string | undefined>) {
    this.assignProperty('path', value);
  }

  /**
   * Disposes the text of a path, with its undo history and the place the user was in it: for a document the app
   * closed. Nothing for the text shown now, and for a text this field did not make.
   */
  closePath(path: string): void {
    const monaco = this.monaco;
    if (!monaco) return;
    const parts = this.editorParts;
    const address = String(this.addressOf(monaco, path));
    const model = parts.made.get(address);
    if (!model || model === this.editor?.getModel()) return;
    parts.made.delete(address);
    parts.views.delete(address);
    if (!model.isDisposed()) model.dispose();
  }

  protected override createEngine(monaco: MonacoApi, host: HTMLElement, options: MonacoEditorOptions): StandaloneEditor {
    const parts = this.editorParts;
    const path = this.peekProperty<string>('path');
    const editor = monaco.editor.create(host, {
      ...options,
      ...(path === undefined ? { value: this.peekValue(), language: this.peekProperty<string>('language') ?? 'plaintext' } : { model: this.textOf(monaco, path) }),
      theme: engineTheme(),
    });
    // The text made from a value has no path: it is the field's to dispose, like the ones it makes for a path.
    const first = editor.getModel();
    if (path === undefined && first) parts.made.set(String(first.uri), first);
    // A text the engine already had under the path may differ from the value: settled once the editor is in place.
    if (path !== undefined) {
      parts.fresh = true;
      parts.valueGiven = this.peekProperty<string>('value') !== undefined;
      this.queueText();
    }
    editor.onDidChangeModelContent(() => {
      if (parts.writing) return;
      parts.committing = true;
      try {
        this.commit(editor.getValue());
      } finally {
        parts.committing = false;
      }
    });
    return editor;
  }

  protected override updateEngine(editor: StandaloneEditor, options: MonacoEditorOptions): void {
    editor.updateOptions(options);
  }

  protected override disposeEngine(editor: StandaloneEditor): void {
    const parts = this.editorParts;
    editor.dispose();
    for (const model of parts.made.values()) if (!model.isDisposed()) model.dispose();
    parts.made.clear();
    parts.views.clear();
  }

  protected override textEditorOf(editor: StandaloneEditor): StandaloneEditor {
    return editor;
  }

  /** With a path, the value waits for the end of the turn: a path and a value changed together arrive in either order. */
  protected override renderValue(value: string): void {
    if (this.peekProperty<string>('path') === undefined) {
      this.writeValue(value);
      return;
    }
    // What the user typed is already in the text shown: it is not a value given to the next one.
    const parts = this.editorParts;
    if (parts.committing) return;
    parts.valueGiven = true;
    this.queueText();
  }

  private get editorParts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    return (self[PARTS] ??= { writing: false, made: new Map(), views: new Map(), queued: false, valueGiven: false, fresh: false, committing: false });
  }

  private writeValue(value: string): void {
    const parts = this.editorParts;
    const model = this.editor?.getModel();
    if (!model) return;
    parts.writing = true;
    try {
      writeText(model, value);
    } finally {
      parts.writing = false;
    }
  }

  private queueText(): void {
    const parts = this.editorParts;
    if (parts.queued) return;
    parts.queued = true;
    queueMicrotask(() => {
      parts.queued = false;
      if (!this.isDisposed) this.showText();
    });
  }

  /** Shows the text of the path given now, then gives it the value: in that order, whichever of the two changed first. */
  private showText(): void {
    const editor = this.editor;
    const monaco = this.monaco;
    if (!editor || !monaco) return;
    const parts = this.editorParts;
    const path = this.peekProperty<string>('path');
    const shown = editor.getModel();
    const wanted = path === undefined ? shown : this.textOf(monaco, path);
    const switched = !!wanted && wanted !== shown;
    if (wanted && switched) {
      if (shown) parts.views.set(String(shown.uri), editor.saveViewState());
      // Showing another text is not the user's change of this one.
      parts.writing = true;
      try {
        editor.setModel(wanted);
      } finally {
        parts.writing = false;
      }
      editor.restoreViewState(parts.views.get(String(wanted.uri)) ?? null);
      this.renderLanguage();
      this.renderMarkers();
    }
    const given = parts.valueGiven;
    const arrived = switched || parts.fresh;
    parts.valueGiven = parts.fresh = false;
    // A text just shown with no value of its own in this turn is the document as it stands: the field takes it.
    if (arrived && !given && wanted) this.value = wanted.getValue();
    else this.writeValue(this.peekValue());
  }

  /** The text of a path: the one the engine already has under that address, else a new one made from the value. */
  private textOf(monaco: MonacoApi, path: string): TextModel {
    const address = this.addressOf(monaco, path);
    const known = monaco.editor.getModel(address);
    if (known) return known;
    // Without a language given, the engine tells it from the path.
    const model = monaco.editor.createModel(this.peekValue(), this.peekProperty<string>('language'), address);
    this.editorParts.made.set(String(address), model);
    return model;
  }

  private addressOf(monaco: MonacoApi, path: string) {
    return ADDRESS.test(path) ? monaco.Uri.parse(path) : monaco.Uri.file(path);
  }

  /** The language given goes to the text shown; a text with a path and no language given keeps the one the engine told from the path. */
  private renderLanguage(): void {
    const model = this.editor?.getModel();
    const language = this.peekProperty<string>('language');
    if (!model || (language === undefined && this.peekProperty<string>('path') !== undefined)) return;
    this.monaco?.editor.setModelLanguage(model, language || 'plaintext');
  }
}
