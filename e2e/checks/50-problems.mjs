// Markers and problems with the real engine: the JSON service's own, and the ones the app gives.
import { becomes, textOf } from '../editor.mjs';

export default async ({ page, base, check }) => {
  await page.goto(base + 'problems', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  const example = page.locator('.docs-example').nth(0);
  const host = example.locator('.mx-monaco-field__host');
  const log = example.locator('.docs-log');
  const items = example.locator('.docs-problems li');
  const says = async (text) => page.waitForFunction(({ el, text }) => el.textContent === text, { el: await log.elementHandle(), text });
  const press = (name) => example.getByRole('button', { name, exact: true }).click();

  // The text is not valid JSON: the engine's own service says so.
  await says('1 problem(s)');
  check('a problem the language service found is reported', /^error line \d+: .+ \(json\)$/.test(await items.first().textContent()), await items.first().textContent());
  await host.locator('.squiggly-error').first().waitFor();
  check('the engine underlines it', true);

  await press('Check on the server');
  await says('2 problem(s)');
  const texts = await items.allTextContents();
  check('a marker the app gives is reported as the field’s own', texts.includes('warning line 3: The page size cannot be more than 1000. (field)'), texts.join(' | '));
  await host.locator('.squiggly-warning').first().waitFor();
  check('the engine underlines the marker given', true);

  await press('Clear its answer');
  await says('1 problem(s)');
  // The engine takes the underline away with a later frame.
  await page.waitForFunction((el) => !el.querySelector('.squiggly-warning'), await host.elementHandle());
  check('markers taken back are gone from the text', true);

  // A valid text: the service takes its problem back.
  await host.locator('.view-lines').click();
  await page.keyboard.press('Control+a');
  // A number is valid JSON, and has no bracket for the engine to close by itself.
  await page.keyboard.type('42');
  check('the text is valid JSON now', await becomes(example, '42'), await textOf(example));
  await says('0 problem(s)');
  check('no problem is left', (await items.count()) === 0);
};
