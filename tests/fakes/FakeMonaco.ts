import type { MonacoApi } from '../../src/monaco/monaco-api';
import { FakeDiffEditor } from './FakeDiffEditor';
import { FakeEditor } from './FakeEditor';
import { FakeModel } from './FakeModel';

const LANGUAGES: Record<string, string> = { ts: 'typescript', js: 'javascript', json: 'json', sql: 'sql', css: 'css' };

/** The language the engine tells from the extension of a path. */
function languageOf(path: string): string {
  return LANGUAGES[path.split('.').pop() ?? ''] ?? 'plaintext';
}

function address(text: string): { toString(): string } {
  return { toString: () => text };
}

/** A theme as the engine takes one. */
export interface FakeTheme {
  base: string;
  inherit: boolean;
  rules: { token: string; foreground?: string; background?: string; fontStyle?: string }[];
  colors: Record<string, string>;
}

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
    createDiffEditor: (element: HTMLElement, options?: Record<string, unknown>): FakeDiffEditor => {
      const editor = new FakeDiffEditor(element, options ?? {});
      this.diffEditors.push(editor);
      return editor;
    },
    createModel: (value: string, language?: string, address?: object): FakeModel => {
      const model = new FakeModel(value, language ?? languageOf(String(address ?? '')), address && String(address));
      this.models.push(model);
      return model;
    },
    getModel: (address: object): FakeModel | null => this.models.find((model) => !model.disposed && String(model.uri) === String(address)) ?? null,
    setModelMarkers: (model: FakeModel, owner: string, markers: object[]): void => {
      const address = String(model.uri);
      this.markers = this.markers.filter((marker) => !(marker.address === address && marker.owner === owner));
      this.markers.push(...markers.map((marker) => ({ ...marker, owner, address, resource: model.uri })));
      for (const listener of [...this.markerListeners]) listener([model.uri]);
    },
    getModelMarkers: (filter: { resource: object }): object[] => this.markers.filter((marker) => marker.address === String(filter.resource)),
    onDidChangeMarkers: (listener: (texts: object[]) => void): { dispose(): void } => {
      this.markerListeners.add(listener);
      return { dispose: () => void this.markerListeners.delete(listener) };
    },
    defineTheme: (name: string, data: FakeTheme): void => {
      this.themes.set(name, data);
    },
    setTheme: (name: string): void => {
      this.theme = name;
      this.themeSets.push(name);
    },
    remeasureFonts: (): void => {
      this.remeasured++;
    },
  };

  /** The themes defined, by name. */
  readonly themes = new Map<string, FakeTheme>();
  /** The theme the whole page shows: the one set last. */
  theme = 'vs';
  /** Every theme set, in order. */
  readonly themeSets: string[] = [];
  /** How many times the fonts were measured again. */
  remeasured = 0;

  /** The theme shown, when it is one that was defined. */
  get shownTheme(): FakeTheme | undefined {
    return this.themes.get(this.theme);
  }

  readonly MarkerSeverity = { Hint: 1, Info: 2, Warning: 4, Error: 8 };

  /** The engine's JSON service, as its full module carries it: its being here says that JSON texts are looked at. */
  readonly json = {};

  readonly Uri = {
    file: (path: string) => address(`file:///${path.replace(/^\/+/, '')}`),
    parse: (text: string) => address(text),
  };

  /** Every marker set, on any text, by any owner. */
  markers: ({ owner: string; address: string } & Record<string, unknown>)[] = [];
  /** Who hears the markers change; empty once every field is gone. */
  readonly markerListeners = new Set<(texts: object[]) => void>();

  /** The editors of two texts made so far. */
  readonly diffEditors: FakeDiffEditor[] = [];
  /** The texts made on their own (`createModel`). */
  readonly models: FakeModel[] = [];

  get lastDiff(): FakeDiffEditor {
    return this.diffEditors[this.diffEditors.length - 1];
  }

  /** This stand-in, typed as the module a loader gives. */
  get api(): MonacoApi {
    return this as unknown as MonacoApi;
  }

  get last(): FakeEditor {
    return this.editors[this.editors.length - 1];
  }
}
