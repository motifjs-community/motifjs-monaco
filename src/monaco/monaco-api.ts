/** What the package uses of the engine: the `editor` part of the `monaco-editor` module. A smaller build of the engine gives it too. */
export type MonacoApi = Pick<typeof import('monaco-editor'), 'editor'>;
