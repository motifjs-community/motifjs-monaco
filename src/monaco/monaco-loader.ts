import type { MonacoApi } from './monaco-api';

/** Loads the editor engine. Called when the first editor is shown, and again only after a load that failed. */
export type MonacoLoader = () => Promise<MonacoApi>;
