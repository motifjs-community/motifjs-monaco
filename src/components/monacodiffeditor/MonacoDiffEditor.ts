import { Emitter, type Bind, type Event as MotifEvent, type IBaseProp } from '@motifx/core';
import { engineTheme } from '../../monaco/engine-theme';
import type { MonacoApi } from '../../monaco/monaco-api';
import type { MonacoDiffEditorOptions } from '../../monaco/monaco-diff-editor-options';
import type { StandaloneDiffEditor } from '../../monaco/standalone-diff-editor';
import type { StandaloneEditor } from '../../monaco/standalone-editor';
import { writeText } from '../../monaco/write-text';
import { MonacoField } from '../monacofield/MonacoField';
import type { DiffUpdatedEventArgs } from './diff-updated-event-args';
import type { MonacoDiffEditorProps } from './monaco-diff-editor-props';

const OWN = ['original', 'originalLabel', 'language', 'sideBySide'] as const;

const PARTS = Symbol('mx.monaco-diff-editor');

interface Parts {
  /** A value is being written into the changed text: the change it reports is not the user's. */
  writing: boolean;
  readonly updated: Emitter<DiffUpdatedEventArgs>;
}

/**
 * Two texts and what differs between them, as a field: `original` is the text compared with, and the value is the
 * changed text, which the user edits and `x-model` binds. Beside each other, or as one text with the changes in it.
 *
 * @example
 * <MonacoDiffEditor label="Review" language="sql" original={() => this.state.saved} x-model={() => this.state.draft} />
 *
 * const review = new MonacoDiffEditor({ label: 'Review', original: saved, value: draft, readOnly: true });
 * review.onDiffUpdated((e) => (this.state.changes = e.changes));
 */
export class MonacoDiffEditor extends MonacoField<StandaloneDiffEditor, MonacoDiffEditorOptions, MonacoDiffEditorProps> {
  constructor(props?: IBaseProp<MonacoDiffEditorProps>) {
    super(props);
    const own = (this.props ?? {}) as MonacoDiffEditorProps;
    this.class.add('mx-monaco-diff-editor');
    this.observeProperty<string | undefined>('original', (text) => this.renderOriginal(text ?? ''));
    this.observeProperty<string | undefined>('language', (language) => this.renderLanguage(language));
    for (const name of ['sideBySide', 'originalLabel'] as const) this.observeProperty(name, () => this.applyOptions());
    for (const name of OWN) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.onDiffUpdated) this.onDiffUpdated(own.onDiffUpdated);
    this.motif.setDisposable(() => this.diffParts.updated.dispose());
  }

  get original(): string {
    return this.getProperty<string | undefined>('original') ?? '';
  }
  set original(value: Bind<string>) {
    this.assignProperty('original', value);
  }
  get originalLabel(): string {
    return this.getProperty<string | undefined>('originalLabel') ?? '';
  }
  set originalLabel(value: Bind<string>) {
    this.assignProperty('originalLabel', value);
  }
  get language(): string {
    return this.getProperty<string | undefined>('language') ?? 'plaintext';
  }
  set language(value: Bind<string>) {
    this.assignProperty('language', value);
  }
  /** As set; `undefined` leaves it to the engine. */
  get sideBySide(): boolean | undefined {
    return this.getProperty<boolean | undefined>('sideBySide');
  }
  set sideBySide(value: Bind<boolean>) {
    this.assignProperty('sideBySide', value, Boolean);
  }

  /** The number of places where the two texts differ, as the engine last compared them. This is not reactive: see `onDiffUpdated`. */
  get changeCount(): number {
    return this.editor?.getLineChanges()?.length ?? 0;
  }

  get onDiffUpdated(): MotifEvent<DiffUpdatedEventArgs> {
    return this.diffParts.updated.event;
  }

  /** Moves to the next place where the texts differ. */
  goToNextChange(): void {
    this.editor?.goToDiff('next');
  }

  /** Moves to the previous place where the texts differ. */
  goToPreviousChange(): void {
    this.editor?.goToDiff('previous');
  }

  protected override engineOptions(): MonacoDiffEditorOptions {
    const options = super.engineOptions();
    const sideBySide = this.peekProperty<boolean>('sideBySide');
    if (sideBySide !== undefined) options.renderSideBySide = sideBySide;
    return options;
  }

  protected override createEngine(monaco: MonacoApi, host: HTMLElement, options: MonacoDiffEditorOptions): StandaloneDiffEditor {
    const parts = this.diffParts;
    const editor = monaco.editor.createDiffEditor(host, { ...options, theme: engineTheme() });
    const language = this.peekProperty<string>('language') ?? 'plaintext';
    const original = monaco.editor.createModel(this.peekProperty<string>('original') ?? '', language);
    const modified = monaco.editor.createModel(this.peekValue(), language);
    editor.setModel({ original, modified });
    this.applyTabSize(editor, options);
    this.applyNames(editor, options);
    modified.onDidChangeContent(() => {
      if (!parts.writing) this.commit(modified.getValue());
    });
    editor.onDidUpdateDiff(() => parts.updated.fire({ changes: editor.getLineChanges()?.length ?? 0, source: this }));
    return editor;
  }

  protected override updateEngine(editor: StandaloneDiffEditor, options: MonacoDiffEditorOptions): void {
    editor.updateOptions(options);
    this.applyTabSize(editor, options);
    this.applyNames(editor, options);
  }

  protected override disposeEngine(editor: StandaloneDiffEditor): void {
    const model = editor.getModel();
    editor.dispose();
    for (const text of model ? [model.original, model.modified] : []) if (!text.isDisposed()) text.dispose();
  }

  protected override textEditorOf(editor: StandaloneDiffEditor): StandaloneEditor {
    return editor.getModifiedEditor();
  }

  protected override renderValue(value: string): void {
    const parts = this.diffParts;
    const model = this.editor?.getModel()?.modified;
    if (!model) return;
    parts.writing = true;
    try {
      writeText(model, value);
    } finally {
      parts.writing = false;
    }
  }

  private get diffParts(): Parts {
    const self = this as unknown as { [PARTS]?: Parts };
    return (self[PARTS] ??= { writing: false, updated: new Emitter() });
  }

  private renderOriginal(text: string): void {
    const model = this.editor?.getModel()?.original;
    if (model && model.getValue() !== text) model.setValue(text);
  }

  private renderLanguage(language: string | undefined): void {
    const model = this.editor?.getModel();
    const monaco = this.monaco;
    if (!model || !monaco) return;
    for (const text of [model.original, model.modified]) monaco.editor.setModelLanguage(text, language || 'plaintext');
  }

  /** Each of the two texts has a name for screen readers: the label for the changed one, `originalLabel` for the other. */
  private applyNames(editor: StandaloneDiffEditor, options: MonacoDiffEditorOptions): void {
    editor.getModifiedEditor().updateOptions({ ariaLabel: options.ariaLabel });
    editor.getOriginalEditor().updateOptions({ ariaLabel: this.peekProperty<string>('originalLabel') || options.ariaLabel });
  }

  /** The width of a tab belongs to the texts, not to the editor that shows them. */
  private applyTabSize(editor: StandaloneDiffEditor, options: MonacoDiffEditorOptions): void {
    const model = editor.getModel();
    if (!model || options.tabSize === undefined) return;
    for (const text of [model.original, model.modified]) text.updateOptions({ tabSize: options.tabSize });
  }
}
