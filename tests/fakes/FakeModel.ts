/** The engine's text model, as far as the editor field uses it. */
export class FakeModel {
  language: string;
  disposed = false;
  /** How many times the field wrote a text into the model. */
  writes = 0;
  /** What the field did to the undo history, in order: `stop` closes a step, `edit` adds to the open one. */
  history: ('stop' | 'edit')[] = [];
  /** How many times the text was replaced outright. */
  sets = 0;
  /** The options of the text itself (the width of a tab …). */
  readonly options: Record<string, unknown> = {};
  private text: string;
  private readonly listeners = new Set<() => void>();

  constructor(text: string, language: string, address?: string) {
    this.text = text;
    this.language = language;
    if (address) this.uri.text = address;
  }

  getLanguageId(): string {
    return this.language;
  }

  getValue(): string {
    return this.text;
  }

  private static made = 0;

  /** The address of the text, as the engine names a text made without one. */
  readonly uri = { text: `inmemory://model/${++FakeModel.made}`, toString(): string { return this.text; } };

  getLineCount(): number {
    return this.text.split('\n').length;
  }

  getLineMaxColumn(line: number): number {
    return this.text.split('\n')[line - 1].length + 1;
  }

  private readonly fullRange = {};

  getFullModelRange(): object {
    return this.fullRange;
  }

  pushStackElement(): void {
    this.history.push('stop');
  }

  pushEditOperations(_before: unknown, edits: { text: string }[]): null {
    this.writes++;
    this.history.push('edit');
    this.change(edits[0].text);
    return null;
  }

  /** The text changes and whoever listens hears it: what the user's typing does. */
  change(text: string): void {
    this.text = text;
    for (const listener of [...this.listeners]) listener();
  }

  onChange(listener: () => void): void {
    this.listeners.add(listener);
  }

  onDidChangeContent(listener: () => void): void {
    this.listeners.add(listener);
  }

  /** Replaces the text outright, as the engine's `setValue` does: no step in the undo history. */
  setValue(text: string): void {
    this.sets++;
    this.change(text);
  }

  updateOptions(options: Record<string, unknown>): void {
    Object.assign(this.options, options);
  }

  isDisposed(): boolean {
    return this.disposed;
  }

  dispose(): void {
    this.disposed = true;
    this.listeners.clear();
  }
}
