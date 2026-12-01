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

  // Errors and validation: an error in the text fails the field, which then follows its problems.
  const invalid = page.locator('.docs-example').nth(1);
  const field = invalid.locator('.mx-monaco-editor');
  const result = invalid.locator('.docs-log');
  const marked = async (on) => page.waitForFunction(({ el, on }) => el.hasAttribute('data-invalid') === on, { el: await field.elementHandle(), on });
  await invalid.locator('.squiggly-error').first().waitFor();
  check('a text with an error is not shown as invalid before it is validated', !(await field.evaluate((el) => el.hasAttribute('data-invalid'))));
  await invalid.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForFunction((el) => el.textContent === 'Not saved.', await result.elementHandle());
  await marked(true);
  const message = await field.locator('.mx-field__message').textContent();
  check('validate() fails on an error the language service found, with its message', /expected/i.test(message), message);

  await invalid.locator('.view-lines').click();
  await page.keyboard.press('Control+a');
  await page.keyboard.type('7');
  await marked(false);
  check('the field checks itself again when the error is gone', true);
  await page.keyboard.type(' x');
  await marked(true);
  check('and again when one comes back', true);
  await invalid.getByRole('button', { name: 'Errors fail the field', exact: true }).click();
  await marked(false);
  check('checkProblems off leaves the problems out of the validation', true);
  await invalid.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForFunction((el) => el.textContent === 'Saved.', await result.elementHandle());
  check('and validate() passes', true);
};
