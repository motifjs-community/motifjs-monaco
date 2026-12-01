// The engine's workers, handed to it by the package: the app calls provideMonacoWorkers() once and writes no setup
// of its own. Plain JavaScript on purpose: the build copies this file and the ones in workers/ as they are, so the
// app's bundler is the one that sees the workers. Each is reached by a relative address, which a bundler follows in
// a dependency too; the engine's own files are named in the small files of workers/, where they are plain imports.
// Those files keep the names the engine gives its own worker files, so a bundler makes each worker once.

/**
 * Tells the engine how to start its workers: the editor's own, and those of the language services (JSON, CSS, HTML,
 * TypeScript and JavaScript). Call it once where the app starts, before the first editor is shown.
 */
export function provideMonacoWorkers() {
  self.MonacoEnvironment = {
    getWorker(_id, label) {
      if (label === 'json') return new Worker(new URL('./workers/json.worker.js', import.meta.url), { type: 'module' });
      if (label === 'css' || label === 'scss' || label === 'less') return new Worker(new URL('./workers/css.worker.js', import.meta.url), { type: 'module' });
      if (label === 'html' || label === 'handlebars' || label === 'razor') return new Worker(new URL('./workers/html.worker.js', import.meta.url), { type: 'module' });
      if (label === 'typescript' || label === 'javascript') return new Worker(new URL('./workers/ts.worker.js', import.meta.url), { type: 'module' });
      return new Worker(new URL('./workers/editor.worker.js', import.meta.url), { type: 'module' });
    },
  };
}
