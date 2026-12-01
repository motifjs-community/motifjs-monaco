import { FakeModel } from './FakeModel';

/** The engine's editor, as far as the editor field uses it. */
export class FakeEditor {
  readonly element: HTMLElement;
  readonly options: Record<string, unknown>;
  model: FakeModel;
  disposed = false;
  focused = false;
  /** The ids of the actions the editor has, with how many times each ran. */
  readonly actions = new Map<string, number>();
  /** What `trigger` was asked to do, in order. */
  readonly triggered: string[] = [];
  /** The selection as offsets into the text. */
  selection: { start: number; end: number } | 'all' = { start: 0, end: 0 };
  private readonly focusListeners = new Set<() => void>();

  /** The places the user was in, given back to the editor in order (`restoreViewState`). */
  readonly restored: unknown[] = [];
  private readonly contentListeners = new Set<() => void>();
  private readonly heard = new WeakSet<FakeModel>();

  constructor(element: HTMLElement, options: Record<string, unknown>) {
    this.element = element;
    this.options = { ...options };
    this.model = (options.model as FakeModel | undefined) ?? new FakeModel(String(options.value ?? ''), String(options.language ?? 'plaintext'));
    this.hear(this.model);
  }

  getModel(): FakeModel {
    return this.model;
  }

  /** Shows another text; the editor hears only the text it shows. */
  setModel(model: FakeModel): void {
    this.model = model;
    this.hear(model);
  }

  saveViewState(): { of: string } {
    return { of: String(this.model.uri) };
  }

  restoreViewState(state: unknown): void {
    this.restored.push(state);
  }

  private hear(model: FakeModel): void {
    if (this.heard.has(model)) return;
    this.heard.add(model);
    model.onChange(() => {
      if (this.model === model) for (const listener of [...this.contentListeners]) listener();
    });
  }

  getValue(): string {
    return this.model.getValue();
  }

  updateOptions(options: Record<string, unknown>): void {
    Object.assign(this.options, options);
  }

  onDidChangeModelContent(listener: () => void): void {
    this.contentListeners.add(listener);
  }

  onDidFocusEditorText(listener: () => void): void {
    this.focusListeners.add(listener);
  }

  focus(): void {
    this.focused = true;
    for (const listener of [...this.focusListeners]) listener();
  }

  hasTextFocus(): boolean {
    return this.focused;
  }

  getAction(id: string): { isSupported(): boolean; run(): Promise<void> } | null {
    if (!this.actions.has(id)) return null;
    return {
      isSupported: () => true,
      run: async () => void this.actions.set(id, this.actions.get(id)! + 1),
    };
  }

  getSelection(): { start: number; end: number } | 'all' {
    return this.selection;
  }

  setSelection(selection: unknown): void {
    this.selection = selection === this.model.getFullModelRange() ? 'all' : (selection as { start: number; end: number });
  }

  pushUndoStop(): boolean {
    this.model.history.push('stop');
    return true;
  }

  /** Replaces the range given with the text, as the user's typing would; nothing while read-only. */
  executeEdits(_source: string, edits: { range: { start: number; end: number } | 'all'; text: string }[]): boolean {
    if (this.options.readOnly) return false;
    const { range, text } = edits[0];
    const before = this.model.getValue();
    const { start, end } = range === 'all' ? { start: 0, end: before.length } : range;
    this.model.history.push('edit');
    this.model.change(before.slice(0, start) + text + before.slice(end));
    return true;
  }

  trigger(_source: string, handler: string): void {
    this.triggered.push(handler);
  }

  /** The real editor disposes the model it made from the value given. */
  dispose(): void {
    this.disposed = true;
    this.model.dispose();
  }
}
