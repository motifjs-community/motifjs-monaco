import type { RouteItem } from '@motifx/core';
import { DocsLayout } from '../layout/DocsLayout';
import { PAGES, type PageId } from './pages';

const LOAD: Record<PageId, () => Promise<unknown>> = {
  home: () => import('../pages/home/HomePage'),
  'monaco-editor': () => import('../pages/monaco-editor/MonacoEditorPage'),
  documents: () => import('../pages/documents/DocumentsPage'),
  diff: () => import('../pages/diff/DiffPage'),
  options: () => import('../pages/options/OptionsPage'),
  commands: () => import('../pages/commands/CommandsPage'),
  problems: () => import('../pages/problems/ProblemsPage'),
  theme: () => import('../pages/theme/ThemePage'),
};

/** One layout; every page is loaded when it is first opened. */
export const routes: RouteItem[] = [
  {
    path: '/',
    control: DocsLayout,
    childs: PAGES.map((page) => ({ path: page.path, name: page.id, meta: { page: page.id }, control: LOAD[page.id] }) as RouteItem),
  },
];
