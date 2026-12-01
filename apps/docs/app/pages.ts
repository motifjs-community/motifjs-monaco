/** The pages of the site in reading order, as the top bar lists them. */
export const PAGES = [
  { id: 'home', label: 'Overview', title: '@motifx-community/monaco', path: '/' },
  { id: 'monaco-editor', label: 'MonacoEditor', title: 'MonacoEditor', path: '/monaco-editor' },
] as const;

export type PageId = (typeof PAGES)[number]['id'];
