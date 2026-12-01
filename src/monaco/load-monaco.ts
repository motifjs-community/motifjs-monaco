import type { MonacoApi } from './monaco-api';
import type { MonacoLoader } from './monaco-loader';

let loader: MonacoLoader = () => import('monaco-editor');
let loading: Promise<MonacoApi> | null = null;

/**
 * Replaces how the engine is loaded: a smaller build of it, a copy the app already holds, a stand-in in tests.
 * Call it before the first editor is shown.
 *
 * @example
 * setMonacoLoader(() => import('monaco-editor/editor'));
 */
export function setMonacoLoader(next: MonacoLoader): void {
  loader = next;
  loading = null;
}

/** The engine, loaded on the first call and shared by every editor. A load that failed is tried again on the next call. */
export function loadMonaco(): Promise<MonacoApi> {
  if (loading) return loading;
  const started = loader();
  loading = started;
  started.catch(() => {
    if (loading === started) loading = null;
  });
  return started;
}
