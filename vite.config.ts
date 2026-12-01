/// <reference types="vitest/config" />
import compiler from '@motifx/compiler';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

const entry = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Library build. CSS is assembled separately by scripts/build-css.mjs.
export default defineConfig({
  plugins: [compiler()],
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
    // One @motifx/core only: two copies would mean two reactivity engines.
    dedupe: ['@motifx/core'],
  },
  build: {
    lib: {
      entry: { index: entry('./src/index.ts') },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      // Core, the kit and the editor engine are the app's: one copy of each, and the engine stays a
      // dynamic import the app's bundler splits off.
      external: [/^@motifx\/core/, /^@motifx-community\//, /^monaco-editor/],
    },
    sourcemap: true,
    minify: false,
    target: 'es2021',
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    // The design system's build imports its files without extensions, which Node alone cannot load:
    // the community packages go through Vite in tests, as they do in an app.
    server: { deps: { inline: [/@motifx-community\//] } },
  },
});
