/** The pages of the site in reading order, as the top bar lists them. */
export const PAGES = [
  { id: 'home', label: 'Overview', title: '@motifx-community/monaco', path: '/' },
  { id: 'monaco-editor', label: 'MonacoEditor', title: 'MonacoEditor', path: '/monaco-editor' },
  { id: 'diff', label: 'MonacoDiffEditor', title: 'MonacoDiffEditor', path: '/diff' },
  { id: 'options', label: 'Options', title: 'Options and states', path: '/options' },
  { id: 'commands', label: 'Commands', title: 'Commands and the engine', path: '/commands' },
] as const;

export type PageId = (typeof PAGES)[number]['id'];
