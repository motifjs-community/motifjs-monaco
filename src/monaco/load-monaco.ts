import { errorHandler } from '@motifx/core';
import { uiLocale } from '@motifx-community/ui';
import { loadEngineLanguage } from './engine-language';
import type { MonacoApi } from './monaco-api';
import type { MonacoLoader } from './monaco-loader';

let loader: MonacoLoader = () => import('monaco-editor');
let loading: Promise<MonacoApi> | null = null;

/**
 * The engine's own texts in the language the kit shows when the engine is loaded. The engine reads them once, as
 * it loads: a language chosen later shows after the page is loaded again. Without them the engine is in English.
 */
async function loadLanguage(): Promise<void> {
  try {
    await uiLocale.ready;
    await loadEngineLanguage(uiLocale.locale);
  } catch (reason) {
    errorHandler.report(reason instanceof Error ? reason : new Error(String(reason)));
  }
}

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
  const load = loader;
  const started = loadLanguage().then(() => load());
  loading = started;
  started.catch(() => {
    if (loading === started) loading = null;
  });
  return started;
}
