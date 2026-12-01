// The theme with the real engine: made from the look of the page, following it as it changes, the app's own
// tokens, and a theme of the engine instead.
import { useTheme } from '../theme.mjs';

const rgbOf = (hex) => `rgb(${[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;

export default async ({ page, base, check }) => {
  await page.goto(base + 'theme', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  const example = page.locator('.docs-example').nth(0);
  const editor = example.locator('.mx-monaco-field__host > .monaco-editor');
  const press = (name) => example.getByRole('button', { name, exact: true }).click();
  // A token of the design system as the page gives it now, written with six digits as the engine writes a color
  // (the built styles shorten `#ffffff` to `#fff`).
  const token = async (name) => {
    const text = await page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toLowerCase(), name);
    return /^#[0-9a-f]{3}$/.test(text) ? `#${[...text.slice(1)].map((digit) => digit + digit).join('')}` : text;
  };
  const ground = () => editor.evaluate((el) => getComputedStyle(el).getPropertyValue('--vscode-editor-background').trim().toLowerCase());
  // The engine sets a theme with a later frame: wait for the ground it draws.
  const groundBecomes = async (want) => {
    try {
      await page.waitForFunction(({ el, want }) => getComputedStyle(el).getPropertyValue('--vscode-editor-background').trim().toLowerCase() === want, { el: await editor.elementHandle(), want }, { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  };
  const keyword = () => example.locator('.view-line span', { hasText: /^export$/ }).first().evaluate((el) => getComputedStyle(el).color);
  const classes = () => editor.evaluate((el) => el.className);

  await useTheme(page, 'light');
  check('the editor is drawn on the surface color of the page', await groundBecomes(await token('--mx-color-bg-surface')), await ground());
  check('a keyword takes the accent color the page gives for text', (await keyword()) === rgbOf(await token('--mx-color-accent-fg')), await keyword());
  const light = await ground();

  await useTheme(page, 'dark');
  check('a page that turns dark turns the editor dark', (await groundBecomes(await token('--mx-color-bg-surface'))) && (await ground()) !== light, await ground());
  check('the engine starts from its dark defaults', /\bvs-dark\b/.test(await classes()), await classes());
  check('the keyword follows', (await keyword()) === rgbOf(await token('--mx-color-accent-fg')), await keyword());

  await useTheme(page, 'high-contrast');
  check('high contrast reaches the editor', (await groundBecomes(await token('--mx-color-bg-surface'))) && /\bhc-black\b/.test(await classes()), await classes());

  await useTheme(page, 'light');
  await page.evaluate(() => (document.documentElement.dataset.designLanguage = 'material'));
  check('another design language gives the editor its colors', await groundBecomes(await token('--mx-color-bg-surface')), await ground());
  check('and its font', (await example.locator('.view-lines').evaluate((el) => getComputedStyle(el).fontFamily)).startsWith(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--mx-font-family-mono').trim().split(',')[0])));
  await page.evaluate(() => delete document.documentElement.dataset.designLanguage);
  check('back in the first design language', await groundBecomes(light), await ground());

  // Tokens set by a class of the app.
  await press("Colors of the app's own");
  check('a class that sets the tokens changes the editor, after refresh()', await groundBecomes(await token('--mx-color-ink-10')), await ground());
  check('with the keyword color it gives', (await keyword()) === rgbOf(await token('--mx-color-brass-light1')), await keyword());
  await press("Colors of the app's own");
  check('and the look of the page comes back with the class gone', await groundBecomes(light), await ground());

  // A theme of the engine instead.
  await press('A theme of the engine');
  await page.waitForFunction((el) => /\bhc-black\b/.test(el.className), await editor.elementHandle());
  check('a theme of the engine is shown when it is named', true);
  await press('A theme of the engine');
  check('and the one made from the look again when it is not', await groundBecomes(light), await ground());
  check('on the engine’s light defaults', /\bvs\b/.test(await classes()) && !/\bhc-black\b/.test(await classes()), await classes());
  await useTheme(page, null);
};
