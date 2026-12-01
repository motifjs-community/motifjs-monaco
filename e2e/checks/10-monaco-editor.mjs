// MonacoEditor with the real engine: it loads when an editor is shown, the text is bound both ways, the language
// and the read-only state follow the state, an editor made in code works, validation shows, leaving disposes.

import { becomes, shows as showsText, textOf, typeAtEnd as typeText } from '../editor.mjs';

/** The engine's own part of the build: the chunk of `monaco-editor/esm/vs`. */
const isEngine = (path) => /\/assets\/vs-/.test(path);

export default async ({ page, base, check }) => {
  const requests = [];
  const onRequest = (r) => requests.push(new URL(r.url()).pathname);
  const workers = [];
  const onWorker = (w) => workers.push(w.url());
  page.on('request', onRequest);
  page.on('worker', onWorker);

  const shows = (example, text) => showsText(page, example, text);
  const typeAtEnd = (example, text) => typeText(page, example, text);

  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  check('the overview does not load the engine', !requests.some(isEngine));

  await page.goto(base + 'monaco-editor', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  check('a page with an editor loads the engine', requests.some(isEngine));
  const examples = page.locator('.docs-example');

  // Binding: one text, an editor and a text area.
  const bound = examples.nth(0);
  const area = bound.locator('.mx-text-area textarea');
  const original = await area.inputValue();
  check('the editor shows the text of the state', (await textOf(bound)) === original, await textOf(bound));
  const sizes = await bound.locator('.mx-monaco-editor').evaluate((field) => {
    const box = field.querySelector('.mx-field__box').getBoundingClientRect();
    const editor = field.querySelector('.monaco-editor').getBoundingClientRect();
    return { box: [box.width, box.height], editor: [editor.width, editor.height] };
  });
  check('the editor fills the box of the field', sizes.box[0] - sizes.editor[0] <= 4 && sizes.box[1] - sizes.editor[1] <= 4, JSON.stringify(sizes));

  await typeAtEnd(bound, ' desc');
  await page.waitForFunction((el) => el.value.endsWith(' desc'), await area.elementHandle());
  check('text typed in the editor reaches the state', (await area.inputValue()) === `${original} desc`);
  check('the help line follows the text', (await bound.locator('.mx-monaco-editor .mx-field__message').textContent()) === `${original.length + 5} characters`);

  await area.fill('select 1');
  await shows(bound, 'select 1');
  check('a text changed in the state reaches the editor', (await textOf(bound)) === 'select 1', await textOf(bound));
  await bound.locator('.mx-monaco-field__host .view-lines').click();
  await page.keyboard.press('Control+z');
  await shows(bound, 'order by name desc');
  check('undo takes back a text written from the state', (await area.inputValue()) === `${original} desc`, await area.inputValue());

  await bound.locator('.mx-monaco-editor .mx-field__label').click();
  check('a click on the label puts focus in the editor', await bound.locator('.mx-monaco-field__host').evaluate((host) => host.contains(document.activeElement)));

  // Language and read-only follow the state.
  const followed = examples.nth(1);
  const host = followed.locator('.mx-monaco-field__host');
  check('the editor starts in the language given', (await host.getAttribute('data-mode-id')) === 'typescript');
  await followed.getByRole('button', { name: /Language/ }).click();
  await page.getByRole('menuitemcheckbox', { name: 'json' }).click();
  await shows(followed, '"pageSize"');
  check('a new language reaches the engine', (await host.getAttribute('data-mode-id')) === 'json');
  const sample = '{\n  "name": "orders",\n  "pageSize": 50,\n  "columns": ["id", "customer", "total"]\n}';
  check('the text of the state is shown in the new language', await becomes(followed, sample), await textOf(followed));
  await followed.getByRole('button', { name: 'Read-only' }).click();
  await typeAtEnd(followed, 'zzz');
  await page.waitForTimeout(200);
  check('a read-only editor takes no typing', (await textOf(followed)) === sample, await textOf(followed));
  check('the field is marked read-only', await followed.locator('.mx-monaco-editor').evaluate((field) => field.hasAttribute('data-readonly')));

  // An editor made in code.
  const made = examples.nth(2);
  check('no editor before it is made', (await made.locator('.mx-monaco-editor').count()) === 0);
  await made.getByRole('button', { name: 'Add an editor' }).click();
  await made.locator('.mx-monaco-editor .monaco-editor').waitFor();
  await shows(made, 'const answer = 42;');
  await made.getByRole('button', { name: 'Set its value' }).click();
  await shows(made, 'function greet(name)');
  check('a value set in code is reported as changed by code', /changed by code/.test(await made.locator('.docs-log').textContent()));
  await typeAtEnd(made, ' ');
  await page.waitForFunction((el) => /changed by the user/.test(el.textContent), await made.locator('.docs-log').elementHandle());
  check('typing is reported as changed by the user', true);

  // Validation.
  const validated = examples.nth(3);
  const field = validated.locator('.mx-monaco-editor');
  await validated.getByRole('button', { name: 'Save' }).click();
  await page.waitForFunction((el) => el.hasAttribute('data-invalid'), await field.elementHandle());
  check('an empty required editor is invalid', (await field.locator('.mx-field__message').textContent()).length > 0);
  await typeAtEnd(validated, '42');
  await page.waitForFunction((el) => !el.hasAttribute('data-invalid'), await field.elementHandle());
  check('a valid text clears the error', true);
  await typeAtEnd(validated, ' x');
  await page.waitForFunction((el) => el.hasAttribute('data-invalid'), await field.elementHandle());
  const found = await field.locator('.mx-field__message').textContent();
  check('an error the language service found fails the field, with the error’s own message', /expected/i.test(found), found);
  // A rule of the app's own still counts: valid JSON that is too long. The engine closes the quote typed first.
  await validated.locator('.view-lines').click();
  await page.keyboard.press('Control+a');
  await page.keyboard.type(`"${'a'.repeat(205)}`);
  await page.waitForFunction((el) => el.querySelector('.mx-field__message')?.textContent === 'Keep the settings under 200 characters.', await field.elementHandle());
  check('a rule of the field shows its message once the text is valid JSON', true);

  check('the engine got its editor worker', workers.some((url) => /editor\.worker/.test(url)), workers.join(', '));

  // Leaving the page disposes the editors; coming back makes them again.
  await page.locator('.docs-topnav a', { hasText: 'Overview' }).click();
  await page.waitForFunction(() => !document.querySelector('.mx-monaco-editor'));
  check('leaving the page leaves no editor behind', (await page.locator('.monaco-editor').count()) === 0);
  await page.locator('.docs-topnav a', { hasText: 'MonacoEditor' }).click();
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  check('the page shows its editors again', (await page.locator('.mx-monaco-editor .monaco-editor').count()) === 3);

  page.off('request', onRequest);
  page.off('worker', onWorker);
};
