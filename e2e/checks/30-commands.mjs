// The field's methods and the engine's own API with the real engine.
import { inputOf, shows, textOf, typeAtEnd } from '../editor.mjs';

export default async ({ page, base, check }) => {
  await page.goto(base + 'commands', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  const examples = page.locator('.docs-example');

  // The field's methods.
  const commands = examples.nth(0);
  const press = (name) => commands.getByRole('button', { name, exact: true }).click();
  const log = commands.locator('.docs-log');
  const original = await textOf(commands);
  check('the text starts on one line', !original.includes('\n'), original);
  await press('Format');
  await page.waitForFunction((el) => el.textContent === 'Formatted.', await log.elementHandle());
  // The engine draws a change with its next frame.
  await shows(page, commands, '"pageSize": 50');
  const formatted = await textOf(commands);
  check('format() formats the text', formatted.split('\n').length > 3 && formatted.includes('"pageSize": 50'), formatted);
  await press('Undo');
  await shows(page, commands, '"pageSize":50');
  check('undo() takes the formatting back', (await textOf(commands)) === original);
  await press('Redo');
  await shows(page, commands, '"pageSize": 50');
  check('redo() formats again', (await textOf(commands)) === formatted);
  await press('Insert text');
  await shows(page, commands, '"sort": "id", ');
  check('insertText() puts the text at the caret', (await textOf(commands)).includes('"sort": "id", '));
  await press('Undo');
  await page.waitForFunction((el) => !el.querySelector('.view-lines').textContent.includes('sort'), await commands.elementHandle());
  check('one undo takes the inserted text back', (await textOf(commands)) === formatted);
  // Focus goes back without a click, which would put the caret and drop the selection.
  await press('Select all');
  await inputOf(commands).evaluate((el) => el.focus());
  await page.keyboard.type('7');
  await page.waitForFunction((el) => el.querySelector('.view-lines').textContent === '7', await commands.elementHandle());
  check('selectAll() selects the whole text', (await textOf(commands)) === '7');

  // The engine's own API.
  const engine = examples.nth(1);
  const outputs = engine.locator('.docs-log');
  await typeAtEnd(page, engine, '');
  await page.waitForFunction((el) => /^Line 2, column \d+$/.test(el.textContent), await outputs.nth(0).elementHandle());
  check('a listener added in onEditorCreated hears the engine', /^Line 2, column 15$/.test(await outputs.nth(0).textContent()), await outputs.nth(0).textContent());
  await page.keyboard.press('Control+Enter');
  await page.waitForFunction((el) => el.textContent === 'Ran 1 time(s)', await outputs.nth(1).elementHandle());
  check('an action added in onEditorCreated runs on its key', true);
  check('the key of the action leaves the text alone', (await textOf(engine)) === 'select id, name\nfrom customers');
};
