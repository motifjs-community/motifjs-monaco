// The engine's options with the real engine: the props that have one, `editorOptions`, read-only and disabled.
import { inputOf, shows, textOf, typeAtEnd } from '../editor.mjs';

export default async ({ page, base, check }) => {
  await page.goto(base + 'options', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  const examples = page.locator('.docs-example');
  const toggle = (example, name) => example.getByRole('button', { name }).click();

  // The options with a prop.
  const toggles = examples.nth(0);
  const host = toggles.locator('.mx-monaco-field__host');
  const numbers = () => host.locator('.margin-view-overlays .line-numbers').count();
  const mapWidth = () => host.locator('.minimap').evaluate((map) => map.getBoundingClientRect().width);
  check('an empty editor shows its placeholder', (await host.textContent()).includes('Write the release notes'));
  check('line numbers are shown as the state says', (await numbers()) > 0);
  await toggle(toggles, 'Line numbers');
  await page.waitForFunction((el) => !el.querySelector('.margin-view-overlays .line-numbers'), await host.elementHandle());
  check('line numbers go when the state says so', (await numbers()) === 0);
  check('the minimap is hidden as the state says', (await mapWidth()) === 0);
  await toggle(toggles, 'Minimap');
  await page.waitForFunction((el) => el.querySelector('.minimap').getBoundingClientRect().width > 0, await host.elementHandle());
  check('the minimap shows when the state says so', (await mapWidth()) > 0);
  await typeAtEnd(page, toggles, 'word '.repeat(80));
  await page.waitForFunction((el) => el.querySelectorAll('.view-line').length > 1, await host.elementHandle());
  check('a long line is wrapped as the state says', (await host.locator('.view-line').count()) > 1);
  check('the placeholder goes once there is text', !(await host.textContent()).includes('Write the release notes'));
  await toggle(toggles, 'Word wrap');
  await page.waitForFunction((el) => el.querySelectorAll('.view-line').length === 1, await host.elementHandle());
  check('the line is whole again without wrapping', (await host.locator('.view-line').count()) === 1);

  // Every other option.
  const engine = examples.nth(1);
  const fontSize = () => engine.locator('.mx-monaco-field__host .view-lines').evaluate((lines) => getComputedStyle(lines).fontSize);
  check('editorOptions reaches the engine', (await fontSize()) === '14px', await fontSize());
  await engine.getByRole('button', { name: /Font size/ }).click();
  await page.getByRole('menuitemcheckbox', { name: '18' }).click();
  await page.waitForFunction((el) => getComputedStyle(el.querySelector('.view-lines')).fontSize === '18px', await engine.elementHandle());
  check('editorOptions follows the state', (await fontSize()) === '18px');

  // Read-only and disabled.
  const states = examples.nth(2);
  const field = states.locator('.mx-monaco-editor');
  const input = inputOf(states);
  const original = await textOf(states);
  check('an editor is a Tab stop', (await input.getAttribute('tabindex')) === '0');

  await toggle(states, 'Read-only');
  await typeAtEnd(page, states, 'zzz');
  await page.waitForTimeout(200);
  check('a read-only editor takes no typing (states)', (await textOf(states)) === original, await textOf(states));
  check('a read-only editor stays a Tab stop', (await input.getAttribute('tabindex')) === '0');
  await toggle(states, 'Read-only');

  await toggle(states, 'Disable the editor');
  await page.waitForFunction((el) => el.hasAttribute('data-disabled'), await field.elementHandle());
  check('a disabled editor is no Tab stop', (await input.getAttribute('tabindex')) === '-1');
  // The pointer does not reach a disabled control; focus put there another way still gets no typing in.
  await input.evaluate((el) => el.focus());
  await page.keyboard.type('zzz');
  await page.waitForTimeout(200);
  check('a disabled editor takes no typing', (await textOf(states)) === original);
  await toggle(states, 'Disable the editor');
  await page.waitForFunction((el) => !el.hasAttribute('data-disabled'), await field.elementHandle());
  check('an editor enabled again is a Tab stop', (await input.getAttribute('tabindex')) === '0');

  // A group that is disabled disables the editor in it at once: nothing has to reach the editor first.
  const statesHost = states.locator('.mx-monaco-field__host');
  await toggle(states, 'Disable the group');
  await page.waitForFunction((el) => el.getAttribute('tabindex') === '-1', await input.elementHandle());
  check('an editor in a disabled group is no Tab stop, at once', true);
  check('and says so to screen readers', (await statesHost.getAttribute('aria-disabled')) === 'true');
  check('and is drawn dimmed', Number(await statesHost.evaluate((el) => getComputedStyle(el).opacity)) < 1);
  await input.evaluate((el) => el.focus());
  await page.keyboard.type('zzz');
  await page.waitForTimeout(200);
  check('an editor in a disabled group takes no typing', (await textOf(states)) === original);
  await toggle(states, 'Disable the group');
  await page.waitForFunction((el) => el.getAttribute('tabindex') === '0', await input.elementHandle());
  check('the group enabled again gives the editor back', !(await statesHost.getAttribute('aria-disabled')));
  await typeAtEnd(page, states, ' // ok');
  await shows(page, states, '// ok');
  check('an editor in a group enabled again takes typing', (await textOf(states)) === `${original} // ok`);

  // Hidden and shown again: the same editor, with its text, laid out in its place. The kit takes a hidden control
  // out of the page.
  const width = await statesHost.evaluate((el) => el.getBoundingClientRect().width);
  await toggle(states, 'Hide the editor');
  await page.waitForFunction((el) => !el.querySelector('.mx-monaco-editor'), await states.elementHandle());
  check('a hidden editor is out of the page', (await states.locator('.monaco-editor').count()) === 0);
  await toggle(states, 'Hide the editor');
  await page.waitForFunction(({ el, width }) => el.querySelector('.mx-monaco-field__host > .monaco-editor')?.getBoundingClientRect().width === width, { el: await states.elementHandle(), width });
  check('shown again, the engine fills its place', true);
  check('with the text it had', (await textOf(states)) === `${original} // ok`, await textOf(states));
  await typeAtEnd(page, states, '!');
  await shows(page, states, '// ok!');
  check('and takes typing', true);
};
