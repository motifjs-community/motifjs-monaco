// Several documents in one editor with the real engine: a text per path, its language, undo history and place.
import { becomes, inputOf, textOf, typeAtEnd } from '../editor.mjs';

const ORDERS = "import { total } from './total';\n\nexport const orders = [{ id: 1, lines: [20, 30] }];\n\nconsole.log(total(orders[0].lines));";
const SETTINGS = '{\n  "pageSize": 50\n}';

export default async ({ page, base, check }) => {
  await page.goto(base + 'documents', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  const example = page.locator('.docs-example').nth(0);
  const host = example.locator('.mx-monaco-field__host');
  const open = async (path) => {
    await example.getByRole('button', { name: /Document:/ }).click();
    await page.getByRole('menuitemcheckbox', { name: path }).click();
  };

  check('the first document is shown', await becomes(example, ORDERS), await textOf(example));
  check('the engine tells the language from the path', (await host.getAttribute('data-mode-id')) === 'typescript', await host.getAttribute('data-mode-id'));

  await typeAtEnd(page, example, ' // checked');
  check('the document takes typing', await becomes(example, `${ORDERS} // checked`));

  await open('settings.json');
  check('another path shows its own text', await becomes(example, SETTINGS), await textOf(example));
  check('in its own language', (await host.getAttribute('data-mode-id')) === 'json', await host.getAttribute('data-mode-id'));
  await typeAtEnd(page, example, ' ');

  await open('src/orders.ts');
  check('the first document comes back as it was left', await becomes(example, `${ORDERS} // checked`), await textOf(example));
  // Focus goes back without a click: the caret is where the user left it, at the end.
  await inputOf(example).evaluate((el) => el.focus());
  await page.keyboard.type('!');
  check('with the caret where the user left it', await becomes(example, `${ORDERS} // checked!`), await textOf(example));
  // The engine keeps typing as several steps; past the first one there is nothing left to take back.
  for (let step = 0; step < 8; step++) await page.keyboard.press('Control+z');
  check('and with its own undo history, back to the text it started with', await becomes(example, ORDERS), await textOf(example));
  check('the state holds the text of the document shown', (await example.locator('.docs-log').textContent()) === '5 line(s)');

  await open('settings.json');
  check('the other document kept what was typed in it', await becomes(example, `${SETTINGS} `), JSON.stringify(await textOf(example)));
};
