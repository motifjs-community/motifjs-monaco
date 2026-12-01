import { FakeEditor } from './FakeEditor';
import type { FakeModel } from './FakeModel';

/** The engine's editor of two texts, as far as the diff field uses it. */
export class FakeDiffEditor {
  readonly element: HTMLElement;
  readonly options: Record<string, unknown>;
  readonly originalEditor: FakeEditor;
  readonly modifiedEditor: FakeEditor;
  disposed = false;
  /** Where `goToDiff` was asked to go, in order. */
  readonly went: string[] = [];
  private models: { original: FakeModel; modified: FakeModel } | null = null;
  private changes: object[] = [];
  private readonly listeners = new Set<() => void>();

  constructor(element: HTMLElement, options: Record<string, unknown>) {
    this.element = element;
    this.options = { ...options };
    this.originalEditor = new FakeEditor(element, {});
    this.modifiedEditor = new FakeEditor(element, {});
  }

  setModel(models: { original: FakeModel; modified: FakeModel }): void {
    this.models = models;
    this.originalEditor.model = models.original;
    this.modifiedEditor.model = models.modified;
  }

  getModel(): { original: FakeModel; modified: FakeModel } | null {
    return this.models;
  }

  getOriginalEditor(): FakeEditor {
    return this.originalEditor;
  }

  getModifiedEditor(): FakeEditor {
    return this.modifiedEditor;
  }

  /** The options reach the editor of the changed text as well, as in the engine. */
  updateOptions(options: Record<string, unknown>): void {
    Object.assign(this.options, options);
    Object.assign(this.modifiedEditor.options, options);
  }

  getLineChanges(): object[] {
    return this.changes;
  }

  goToDiff(target: string): void {
    this.went.push(target);
  }

  onDidUpdateDiff(listener: () => void): void {
    this.listeners.add(listener);
  }

  /** The engine finished comparing the two texts: they differ in `count` places. */
  compared(count: number): void {
    this.changes = Array.from({ length: count }, () => ({}));
    for (const listener of [...this.listeners]) listener();
  }

  /** The real editor leaves the texts it was given to whoever made them. */
  dispose(): void {
    this.disposed = true;
    this.listeners.clear();
  }
}
