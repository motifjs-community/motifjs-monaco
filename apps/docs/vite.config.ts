import compiler from '@motifx/compiler';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The docs import the package by its published name, resolved to the source,
// so the pages always run against the current code without a build step.
export default defineConfig({
  plugins: [compiler()],
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
    alias: [
      { find: '@motifx-community/monaco/styles.css', replacement: here('../../src/styles/index.css') },
      { find: '@motifx-community/monaco/workers', replacement: here('../../src/workers.js') },
      { find: '@motifx-community/monaco', replacement: here('../../src/index.ts') },
    ],
    // One @motifx/core only.
    dedupe: ['@motifx/core'],
  },
  // The dependency scan reads the pages as plain JS. With the compiler's default (`jsx: 'preserve'`)
  // their JSX stays in and the scan fails; the scan only reads imports, so any JSX form that needs no
  // import of its own will do. The compiler adds the devtools import itself, where the scan cannot see it.
  optimizeDeps: {
    include: ['@motifx/core/devtools'],
    rolldownOptions: { transform: { jsx: { runtime: 'classic', pragma: 'h', pragmaFrag: 'Fragment' } } },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssTarget: ['chrome120', 'edge120', 'firefox128', 'safari18'],
  },
});
