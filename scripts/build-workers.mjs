// The workers entry of the package (@motifx-community/monaco/workers): copied into dist as it is written. It must
// not go through the library build, which would follow the address of each worker and bundle the engine's workers
// into the package; the app's bundler follows them when it builds the app.
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'src');
const to = join(root, 'dist');

mkdirSync(join(to, 'workers'), { recursive: true });
const files = ['workers.js', 'workers.d.ts', ...readdirSync(join(from, 'workers')).map((name) => join('workers', name))];
for (const file of files) {
  // A byte order mark at the start of a worker file keeps a dev server from rewriting its import.
  if (readFileSync(join(from, file))[0] === 0xef) throw new Error(`${file} starts with a byte order mark`);
  copyFileSync(join(from, file), join(to, file));
}
console.log(`workers: ${files.length} files → dist/`);
