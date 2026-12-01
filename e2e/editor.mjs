// What the checks do with an editor on the page: read the text the engine draws, wait for it, type into it.

const clean = (text) => text.replace(/ /g, ' ');

/** The text an editor inside `scope` shows, line by line as the engine draws it. */
export async function textOf(scope) {
  const lines = await scope.locator('.mx-monaco-field__host .view-line').evaluateAll((all) => all.map((line) => ({ top: line.getBoundingClientRect().top, text: line.textContent })));
  return lines
    .sort((a, b) => a.top - b.top)
    .map((line) => clean(line.text))
    .join('\n');
}

/** Whether the editor inside `scope` comes to show exactly `expected`: the engine draws a change with a later frame. */
export async function becomes(scope, expected, timeout = 5000) {
  for (const end = Date.now() + timeout; ; ) {
    if ((await textOf(scope)) === expected) return true;
    if (Date.now() > end) return false;
    await new Promise((done) => setTimeout(done, 50));
  }
}

/** Waits until the editor inside `scope` shows `text` somewhere. */
export async function shows(page, scope, text) {
  await page.waitForFunction(({ el, text }) => el.querySelector('.view-lines').textContent.replace(/ /g, ' ').includes(text), { el: await scope.elementHandle(), text });
}

/** Clicks into the editor inside `scope`, goes to the end of its text and types. */
export async function typeAtEnd(page, scope, text) {
  await scope.locator('.mx-monaco-field__host .view-lines').click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(text);
}

/** The element of the engine that takes the text focus. */
export function inputOf(scope) {
  return scope.locator('.mx-monaco-field__host [role="textbox"]');
}
