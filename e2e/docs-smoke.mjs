// Real-browser checks over the built docs site: the editor engine itself, which jsdom cannot run,
// and axe-core on every page.
// Run `npm run docs:build` first. Not CI-gated: it needs a local Chrome.
//
//   node e2e/docs-smoke.mjs
//
// Env (all optional):
//   CHROME_PATH  path to chrome.exe (default: standard Windows install)
//   PW_CORE      path to playwright-core (default: resolved from node_modules)
//   PORT         preview port (default 4610)
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { useTheme } from './theme.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chromePath = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pwPath = process.env.PW_CORE ?? 'playwright-core';
const port = Number(process.env.PORT ?? 4610);
const base = `http://localhost:${port}/`;

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require(pwPath));
} catch {
  ({ chromium } = await import(pathToFileURL(pwPath).href));
}
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
// Every page of the site, from its page list.
const PATHS = [...readFileSync(join(root, 'apps/docs/app/pages.ts'), 'utf8').matchAll(/path: '\/([^']*)'/g)].map((m) => m[1]);

let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ` — ${extra}` : ''}`);
  if (!ok) failed++;
};

// Vite preview over apps/docs/dist.
const server = spawn(
  process.execPath,
  [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', 'apps/docs', '--port', String(port), '--strictPort'],
  { cwd: root, stdio: 'ignore' },
);
const killServer = () => {
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    else server.kill('SIGTERM');
  } catch {}
};
process.on('exit', killServer);
for (let i = 0; ; i++) {
  try {
    if ((await fetch(base, { signal: AbortSignal.timeout(1000) })).ok) break;
  } catch {}
  if (i === 60) { console.error('preview server never came up'); process.exit(1); }
  await new Promise((r) => setTimeout(r, 250));
}

const browser = await chromium.launch({ executablePath: chromePath });
try {
  // The checks read the docs in English, whatever the machine's language.
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  // MotifJS reports misuse on the console; the engine reports a worker it could not start there too.
  const notes = [];
  page.on('console', (m) => {
    if ((m.type() === 'warning' || m.type() === 'error') && /\[motifjs\]|MJX\d|worker/i.test(m.text())) notes.push(`${new URL(page.url()).pathname}: ${m.text().slice(0, 160)}`);
  });

  // Axe on every page, in light and dark; nothing reported while a page is opened.
  for (const path of PATHS) {
    const notesBefore = notes.length;
    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    // A page with editors is read once the engine has drawn them and coloured their text.
    if (await page.locator('.mx-monaco-editor').count()) {
      await page.waitForSelector('.mx-monaco-editor .monaco-editor');
      await page.waitForSelector('.mx-monaco-editor .view-line span[class*="mtk"]:not(.mtk1)', { timeout: 5000 }).catch(() => {});
    }
    check(`nothing reported on /${path}`, notes.length === notesBefore, notes.slice(notesBefore, notesBefore + 2).join(' | '));
    await page.addScriptTag({ content: axeSource });
    for (const theme of ['light', 'dark']) {
      // The color transitions end first; axe snapshots styles early in its run.
      await useTheme(page, theme);
      const violations = await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id} (${v.nodes[0].target.join(' ')})`));
      check(`axe clean on /${path} (${theme})`, violations.length === 0, violations.join(', '));
    }
    await useTheme(page, null);
  }

  // Each page's own checks: e2e/checks/*.mjs, in name order.
  for (const file of readdirSync(join(root, 'e2e', 'checks')).filter((f) => f.endsWith('.mjs')).sort()) {
    await page.setViewportSize({ width: 1280, height: 900 });
    try {
      // A check file that does not load is a failed check, not the end of the run.
      const run = (await import(pathToFileURL(join(root, 'e2e', 'checks', file)).href)).default;
      await run({ page, base, check });
    } catch (e) {
      check(`${file} ran to the end`, false, String(e).slice(0, 400));
    }
  }

  check('no uncaught page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  check('nothing reported during the checks', notes.length === 0, notes.slice(0, 3).join(' | '));
} finally {
  await browser.close();
  killServer();
}

console.log(failed === 0 ? '\nSMOKE OK' : `\nSMOKE FAILED (${failed})`);
process.exit(failed === 0 ? 0 : 1);
