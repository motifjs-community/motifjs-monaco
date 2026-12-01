import { FakeModel } from './FakeModel';

/** The engine's editor, as far as the editor field uses it. */
export class FakeEditor {
  readonly element: HTMLElement;
  readonly options: Record<string, unknown>;
  readonly model: FakeModel;
  disposed = false;
  focused = false;

  constructor(element: HTMLElement, options: Record<string, unknown>) {
    this.element = element;
    this.options = { ...options };
    this.model = new FakeModel(String(options.value ?? ''), String(options.language ?? 'plaintext'));
  }

  getModel(): FakeModel {
    return this.model;
  }

  getValue(): string {
    return this.model.getValue();
  }

  updateOptions(options: Record<string, unknown>): void {
    Object.assign(this.options, options);
  }

  onDidChangeModelContent(listener: () => void): void {
    this.model.onChange(listener);
  }

  focus(): void {
    this.focused = true;
  }

  /** The real editor disposes the model it made from the value given. */
  dispose(): void {
    this.disposed = true;
    this.model.dispose();
  }
}
