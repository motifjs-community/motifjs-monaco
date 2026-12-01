/** The pages of the site in reading order, as the top bar lists them. */
export const PAGES = [
  { id: 'home', label: 'Overview', title: '@motifx-community/monaco', path: '/' },
  { id: 'monaco-editor', label: 'MonacoEditor', title: 'MonacoEditor', path: '/monaco-editor' },
  { id: 'documents', label: 'Documents', title: 'Several documents', path: '/documents' },
  { id: 'diff', label: 'MonacoDiffEditor', title: 'MonacoDiffEditor', path: '/diff' },
  { id: 'options', label: 'Options', title: 'Options and states', path: '/options' },
  { id: 'commands', label: 'Commands', title: 'Commands and the engine', path: '/commands' },
  { id: 'problems', label: 'Problems', title: 'Markers and problems', path: '/problems' },
  { id: 'theme', label: 'Theme', title: 'Theme and tokens', path: '/theme' },
] as const;

export type PageId = (typeof PAGES)[number]['id'];
