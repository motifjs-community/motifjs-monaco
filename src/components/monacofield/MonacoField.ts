import { Component, Emitter, errorHandler, untracked, type Bind, type ComponentBase, type Event as MotifEvent, type IBaseProp } from '@motifx/core';
import { Field, parseAccessKey } from '@motifx-community/ui';
import { loadMonaco } from '../../monaco/load-monaco';
import type { MonacoApi } from '../../monaco/monaco-api';
import { toMarkerData, toProblem } from '../../monaco/markers';
import type { MonacoEditorOptions } from '../../monaco/monaco-editor-options';
import type { MonacoMarker } from '../../monaco/monaco-marker';
import type { MonacoProblem } from '../../monaco/monaco-problem';
import type { StandaloneEditor } from '../../monaco/standalone-editor';
import type { EditorCreatedEventArgs } from './editor-created-event-args';
import type { MonacoFieldProps } from './monaco-field-props';
import type { ProblemsChangedEventArgs } from './problems-changed-event-args';

const OPTIONS = ['placeholder', 'lineNumbers', 'minimap', 'wordWrap', 'tabSize', 'editorOptions'] as const;

/** What changes the options the field decides itself. */
const DECIDING = ['text', 'required', 'enabled', 'tabStop'] as const;

const HEIGHT: string = '--_monaco-editor-height';

const PARTS = Symbol('mx.monaco-field');

let fields = 0;

interface Parts<TEditor> {
  /** The part the engine draws into. */
  readonly host: Component<HTMLDivElement>;
  monaco: MonacoApi | null;
  editor: TEditor | null;
  /** Whoever waits for the editor (`whenReady`). */
  waiting: ((editor: TEditor) => void)[];
  readonly created: Emitter<EditorCreatedEventArgs<TEditor>>;
  /** The engine's name for the markers this field sets: its own, so the markers of two fields do not mix. */
  readonly markerOwner: string;
  readonly problemsChanged: Emitter<ProblemsChangedEventArgs>;
  /** Stops hearing the engine's markers change. */
  stopMarkers: (() => void) | null;
}

/**
 * The base of the fields of this package: the part the engine draws into, the engine loaded when the field is
 * shown, the options handed to it, and the editor disposed with the field. A subclass makes the engine's editor
 * (`createEngine`) and keeps the value in it.
 */
export abstract class MonacoField<TEditor, TOptions extends MonacoEditorOptions, TProps extends MonacoFieldProps<TEditor, TOptions>> extends Field<string, TProps> {
  constructor(props?: IBaseProp<TProps>) {
    super(props);
    const own = (this.props ?? {}) as MonacoFieldProps<TEditor, TOptions>;
    this.class.add('mx-monaco-field');
    // An editor takes the width of its place unless told otherwise.
    if (own.stretch === undefined) this.stretch = true;
    this.observeProperty<string | undefined>('height', (height) => this.style({ [HEIGHT]: height ?? '' }));
    for (const name of [...OPTIONS, ...DECIDING]) this.observeProperty(name, () => this.applyOptions());
    this.observeProperty('markers', () => this.renderMarkers());
    if (own.height !== undefined) this.bindProperty('height', own.height);
    for (const name of OPTIONS) if (own[name] !== undefined) this.bindProperty(name, own[name]);
    if (own.markers !== undefined) this.bindProperty('markers', own.markers);
    if (own.onEditorCreated) this.onEditorCreated(own.onEditorCreated);
    if (own.onProblemsChanged) this.onProblemsChanged(own.onProblemsChanged);
    this.motif.setDisposable(() => this.disposeField());
  }

  // Properties (see MonacoFieldProps).

  get height(): string {
    return this.getProperty<string | undefined>('height') ?? '';
  }
  set height(value: Bind<string>) {
    this.assignProperty('height', value);
  }
  get placeholder(): string {
    return this.getProperty<string | undefined>('placeholder') ?? '';
  }
  set placeholder(value: Bind<string>) {
    this.assignProperty('placeholder', value);
  }
  /** As set; `undefined` leaves it to the engine. */
  get lineNumbers(): boolean | undefined {
    return this.getProperty<boolean | undefined>('lineNumbers');
  }
  set lineNumbers(value: Bind<boolean>) {
    this.assignProperty('lineNumbers', value, Boolean);
  }
  /** As set; `undefined` leaves it to the engine. */
  get minimap(): boolean | undefined {
    return this.getProperty<boolean | undefined>('minimap');
  }
  set minimap(value: Bind<boolean>) {
    this.assignProperty('minimap', value, Boolean);
  }
  /** As set; `undefined` leaves it to the engine. */
  get wordWrap(): boolean | undefined {
    return this.getProperty<boolean | undefined>('wordWrap');
  }
  set wordWrap(value: Bind<boolean>) {
    this.assignProperty('wordWrap', value, Boolean);
  }
  /** As set; `undefined` leaves it to the engine. */
  get tabSize(): number | undefined {
    return this.getProperty<number | undefined>('tabSize');
  }
  set tabSize(value: Bind<number>) {
    this.assignProperty('tabSize', value);
  }
  get editorOptions(): TOptions | undefined {
    return this.getProperty<TOptions | undefined>('editorOptions');
  }
  set editorOptions(value: Bind<TOptions>) {
    this.assignProperty('editorOptions', value);
  }
  get markers(): readonly MonacoMarker[] {
    return this.getProperty<readonly MonacoMarker[] | undefined>('markers') ?? [];
  }
  set markers(value: Bind<readonly MonacoMarker[]>) {
    this.assignProperty('markers', value);
  }

  /**
   * Every marker the text carries now: the ones given in `markers`, and the ones the engine's language services
   * found. Empty before the engine is loaded. This is not reactive: see `onProblemsChanged`.
   */
  get problems(): readonly MonacoProblem[] {
    const { monaco, markerOwner } = this.fieldParts;
    const model = this.textEditor?.getModel();
    if (!monaco || !model) return [];
    return monaco.editor.getModelMarkers({ resource: model.uri }).map((marker) => toProblem(monaco, marker, markerOwner));
  }

  get onProblemsChanged(): MotifEvent<ProblemsChangedEventArgs> {
    return this.fieldParts.problemsChanged.event;
  }

  /** The engine's editor, once the engine is loaded and the field is in the page; `null` before that and after dispose. */
  get editor(): TEditor | null {
    return this.fieldParts.editor;
  }

  /** The engine's API, once it is loaded for this field; `null` before. */
  get monaco(): MonacoApi | null {
    return this.fieldParts.monaco;
  }

  get onEditorCreated(): MotifEvent<EditorCreatedEventArgs<TEditor>> {
    return this.fieldParts.created.event;
  }

  /** Whether the text of the editor has focus. This is not reactive. */
  override get focused(): boolean {
    return this.textEditor?.hasTextFocus() ?? false;
  }

  // Methods.

  /** The engine's editor, when it is there: at once if it already is. Never settles for a field disposed before. */
  whenReady(): Promise<TEditor> {
    const parts = this.fieldParts;
    if (parts.editor) return Promise.resolve(parts.editor);
    return new Promise((done) => parts.waiting.push(done));
  }

  override focus(): boolean {
    const editor = this.textEditor;
    if (!editor || !untracked(() => this.isEnabled)) return false;
    editor.focus();
    return true;
  }

  /** Runs an action of the engine by its id (`'editor.action.formatDocument'` …). `false` when there is no such action now. */
  async runAction(id: string): Promise<boolean> {
    const action = this.textEditor?.getAction(id);
    if (!action || !action.isSupported()) return false;
    await action.run();
    return true;
  }

  /** Formats the whole text, where the language has a formatter. `false` when it has none. */
  format(): Promise<boolean> {
    return this.runAction('editor.action.formatDocument');
  }

  /** Puts `text` in place of the selection (at the caret when nothing is selected), as one step the user can undo. */
  insertText(text: string): void {
    const editor = this.textEditor;
    const selection = editor?.getSelection();
    if (!editor || !selection) return;
    editor.pushUndoStop();
    editor.executeEdits('insertText', [{ range: selection, text, forceMoveMarkers: true }]);
    editor.pushUndoStop();
  }

  selectAll(): void {
    const editor = this.textEditor;
    const model = editor?.getModel();
    if (editor && model) editor.setSelection(model.getFullModelRange());
  }

  undo(): void {
    this.textEditor?.trigger('api', 'undo', null);
  }

  redo(): void {
    this.textEditor?.trigger('api', 'redo', null);
  }

  /** Re-reads your data after it has been changed in place: the field's buttons, `editorOptions` and `markers`. */
  override refresh(): void {
    super.refresh();
    this.applyOptions();
    this.renderMarkers();
  }

  override onMounted(): void {
    super.onMounted();
    this.using(
      loadMonaco(),
      (monaco) => this.engineLoaded(monaco),
      (reason) => errorHandler.report(reason instanceof Error ? reason : new Error(String(reason))),
    );
  }

  // For subclasses.

  /** Makes the engine's editor in `host`, with the options the field decided. */
  protected abstract createEngine(monaco: MonacoApi, host: HTMLElement, options: TOptions): TEditor;

  /** Hands new options to the engine's editor. */
  protected abstract updateEngine(editor: TEditor, options: TOptions): void;

  /** Disposes the engine's editor, and the models the field made for it. */
  protected abstract disposeEngine(editor: TEditor): void;

  /** The editor that holds the text of the field: where focus goes and the commands run. */
  protected abstract textEditorOf(editor: TEditor): StandaloneEditor;

  /** The editor that holds the text, once there is one. */
  protected get textEditor(): StandaloneEditor | null {
    const editor = this.fieldParts.editor;
    return editor ? this.textEditorOf(editor) : null;
  }

  protected override createControl(): ComponentBase {
    return this.fieldParts.host;
  }

  protected override emptyValue(): string {
    return '';
  }

  protected override renderReadOnly(on: boolean): void {
    super.renderReadOnly(on);
    this.applyOptions();
  }

  /** The host is a group the label names; the engine's own text area carries the editing semantics. */
  protected override get formRole(): boolean {
    return false;
  }

  /** The options for the engine: the developer's `editorOptions`, then the props given, then what the field decides itself. */
  protected engineOptions(): TOptions {
    const given = (this.peekProperty<TOptions>('editorOptions') ?? {}) as MonacoEditorOptions;
    const options: MonacoEditorOptions = { ...given };
    const lineNumbers = this.peekProperty<boolean>('lineNumbers');
    if (lineNumbers !== undefined) options.lineNumbers = lineNumbers ? 'on' : 'off';
    const minimap = this.peekProperty<boolean>('minimap');
    if (minimap !== undefined) options.minimap = { ...given.minimap, enabled: minimap };
    const wordWrap = this.peekProperty<boolean>('wordWrap');
    if (wordWrap !== undefined) options.wordWrap = wordWrap ? 'on' : 'off';
    const tabSize = this.peekProperty<number>('tabSize');
    if (tabSize !== undefined) options.tabSize = tabSize;
    const placeholder = this.peekProperty<string>('placeholder');
    if (placeholder !== undefined) options.placeholder = placeholder;
    // A field that cannot be used now, itself or through what holds it, takes no typing and no Tab stop.
    const usable = untracked(() => this.isEnabled);
    options.readOnly = !usable || !!this.peekProperty<boolean>('readOnly');
    options.domReadOnly = !usable || !!given.domReadOnly;
    options.tabIndex = usable && this.peekProperty<boolean>('tabStop') !== false ? (given.tabIndex ?? 0) : -1;
    options.ariaLabel = parseAccessKey(this.peekProperty<string>('text') ?? '').text || given.ariaLabel;
    options.ariaRequired = !!this.peekProperty<boolean>('required');
    options.automaticLayout = given.automaticLayout ?? true;
    return options as TOptions;
  }

  /** Hands the options to the engine again; nothing before there is an editor. */
  protected applyOptions(): void {
    const editor = this.fieldParts.editor;
    if (editor) this.updateEngine(editor, this.engineOptions());
  }

  /** Sets the markers given on the text the field holds now; nothing before there is an editor. */
  protected renderMarkers(): void {
    const { monaco, markerOwner } = this.fieldParts;
    const model = this.textEditor?.getModel();
    if (!monaco || !model) return;
    const given = this.peekProperty<readonly MonacoMarker[]>('markers') ?? [];
    monaco.editor.setModelMarkers(model, markerOwner, given.map((marker) => toMarkerData(monaco, model, marker)));
  }

  private get fieldParts(): Parts<TEditor> {
    const self = this as unknown as { [PARTS]?: Parts<TEditor> };
    return (self[PARTS] ??= this.createFieldParts());
  }

  private createFieldParts(): Parts<TEditor> {
    const host = new Component<HTMLDivElement>('div');
    host.class.add('mx-monaco-field__host');
    host.attr.add({ role: 'group' });
    return { host, monaco: null, editor: null, waiting: [], created: new Emitter(), markerOwner: `mx-monaco-field-${++fields}`, problemsChanged: new Emitter(), stopMarkers: null };
  }

  private engineLoaded(monaco: MonacoApi): void {
    const parts = this.fieldParts;
    const editor = this.createEngine(monaco, parts.host.element, this.engineOptions());
    parts.monaco = monaco;
    parts.editor = editor;
    // What holds the field may have been disabled since: known for certain when focus arrives.
    this.textEditorOf(editor).onDidFocusEditorText(() => this.applyOptions());
    this.renderMarkers();
    const heard = monaco.editor.onDidChangeMarkers((changed) => this.markersChanged(changed.map(String)));
    parts.stopMarkers = () => heard.dispose();
    for (const done of parts.waiting.splice(0)) done(editor);
    parts.created.fire({ editor, monaco, source: this });
  }

  /** The engine's markers changed on the texts named: told on when this field's text is one of them. */
  private markersChanged(texts: readonly string[]): void {
    const model = this.textEditor?.getModel();
    if (!model || !texts.includes(String(model.uri))) return;
    const problems = this.problems;
    this.fieldParts.problemsChanged.fire({
      problems,
      errors: problems.filter((problem) => problem.severity === 'error').length,
      warnings: problems.filter((problem) => problem.severity === 'warning').length,
      source: this,
    });
  }

  private disposeField(): void {
    const parts = this.fieldParts;
    const editor = parts.editor;
    parts.stopMarkers?.();
    parts.stopMarkers = null;
    parts.editor = null;
    parts.waiting.length = 0;
    parts.created.dispose();
    parts.problemsChanged.dispose();
    if (editor) this.disposeEngine(editor);
    parts.monaco = null;
  }
}
