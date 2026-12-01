import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { provideMonacoWorkers } from './workers';

// The workers entry: which worker each of the engine's labels starts, and that every small file of workers/ names a
// file the engine really has (the engine moved them between versions before).

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

class StartedWorker {
  constructor(
    readonly address: URL | string,
    readonly options?: WorkerOptions,
  ) {}
}

type Environment = { MonacoEnvironment?: { getWorker(id: string, label: string): unknown } };

afterEach(() => {
  vi.unstubAllGlobals();
  delete (globalThis as Environment).MonacoEnvironment;
});

describe('provideMonacoWorkers', () => {
  it('starts the worker of each label as a module, and the editor’s own for any other', () => {
    vi.stubGlobal('Worker', StartedWorker);
    provideMonacoWorkers();
    const started = (label: string): [string, string | undefined] => {
      const worker = (globalThis as Environment).MonacoEnvironment!.getWorker('', label) as StartedWorker;
      return [String(worker.address).split('/').pop()!.split('?')[0], worker.options?.type];
    };
    expect(started('json')).toEqual(['json.worker.js', 'module']);
    for (const label of ['css', 'scss', 'less']) expect(started(label), label).toEqual(['css.worker.js', 'module']);
    for (const label of ['html', 'handlebars', 'razor']) expect(started(label), label).toEqual(['html.worker.js', 'module']);
    for (const label of ['typescript', 'javascript']) expect(started(label), label).toEqual(['ts.worker.js', 'module']);
    for (const label of ['editorWorkerService', 'sql', '']) expect(started(label), label).toEqual(['editor.worker.js', 'module']);
  });

  it('has a small file for each worker, which imports the engine’s file of the same name', () => {
    const files = readdirSync(join(here, 'workers')).sort();
    expect(files).toEqual(['css.worker.js', 'editor.worker.js', 'html.worker.js', 'json.worker.js', 'ts.worker.js']);
    for (const file of files) {
      const bytes = readFileSync(join(here, 'workers', file));
      // A byte order mark would keep a dev server from rewriting the import.
      expect(bytes[0], file).not.toBe(0xef);
      const imported = /^import '(monaco-editor\/[^']+)';\s*$/.exec(bytes.toString('utf8'));
      expect(imported, file).not.toBeNull();
      // The same name as the engine's file: a bundler then makes each worker once.
      expect(imported![1].endsWith(`/${file}`), file).toBe(true);
      expect(() => require.resolve(imported![1]), file).not.toThrow();
    }
  });
});
