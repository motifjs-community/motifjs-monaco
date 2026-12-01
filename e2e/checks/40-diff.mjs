// MonacoDiffEditor with the real engine: two texts compared, the changed one bound, the layout, read-only.

export default async ({ page, base, check }) => {
  await page.goto(base + 'diff', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-diff-editor .monaco-diff-editor');
  const examples = page.locator('.docs-example');

  /** The text of one side of a diff, line by line as the engine draws it. */
  const textOf = async (scope, side) => {
    const lines = await scope.locator(`.editor.${side} .view-line`).evaluateAll((all) => all.map((line) => ({ top: line.getBoundingClientRect().top, text: line.textContent })));
    return lines
      .sort((a, b) => a.top - b.top)
      .map((line) => line.text.replace(/ /g, ' '))
      .join('\n');
  };
  const widthOf = (scope, side) => scope.locator(`.editor.${side}`).evaluate((el) => Math.round(el.getBoundingClientRect().width));

  // A draft against the saved text.
  const review = examples.nth(0);
  const log = review.locator('.docs-log');
  const says = async (pattern) => page.waitForFunction(({ el, source }) => new RegExp(source).test(el.textContent), { el: await log.elementHandle(), source: pattern.source });
  const press = (name) => review.getByRole('button', { name, exact: true }).click();

  await says(/^2 change\(s\)/);
  check('the engine compares the texts and tells how many places differ', /^2 change\(s\)/.test(await log.textContent()), await log.textContent());
  check('the original is the text given', (await textOf(review, 'original')).startsWith('select id, name\nfrom customers'));
  check('the changed text is the value', (await textOf(review, 'modified')).startsWith('select id, name, phone\nfrom customers'));
  const beside = { original: await widthOf(review, 'original'), modified: await widthOf(review, 'modified') };
  check('the texts are beside each other', beside.original > 200 && beside.modified > 200, JSON.stringify(beside));

  const names = await review.evaluate((el) => ['original', 'modified'].map((side) => el.querySelector(`.editor.${side} [role="textbox"]`).getAttribute('aria-label')));
  check('each text has its name for screen readers', names[0] === 'Saved query' && names[1] === 'Query', names.join(', '));

  // The changes are on lines 1 and 4 of the changed text.
  await press('Next change');
  await says(/caret on line 4$/);
  check('goToNextChange() moves to the next change', true);
  await press('Next change');
  await says(/caret on line 1$/);
  check('after the last change it goes round to the first', true);
  await press('Previous change');
  await says(/caret on line 4$/);
  check('goToPreviousChange() moves back', true);

  await press('Side by side');
  await page.waitForFunction((el) => el.querySelector('.editor.original').getBoundingClientRect().width < 50, await review.elementHandle());
  const inline = await widthOf(review, 'modified');
  check('one text with the changes in it when the state says so', inline > beside.modified + 200, `${inline} against ${beside.modified}`);
  await press('Side by side');
  await page.waitForFunction((el) => el.querySelector('.editor.original').getBoundingClientRect().width > 200, await review.elementHandle());

  await press('Discard the changes');
  await says(/^No changes$/);
  check('a text set from the state is compared: no changes left', (await textOf(review, 'modified')) === (await textOf(review, 'original')));

  await review.locator('.editor.modified .view-lines').click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(' desc');
  await says(/^1 change\(s\), caret on line 4$/);
  check('typing in the changed text is compared again', (await textOf(review, 'modified')).endsWith('order by name desc'));

  // Two versions to read.
  const reading = examples.nth(1);
  const before = await textOf(reading, 'modified');
  // As one text, the lines taken out are drawn among the lines of the changed text.
  await reading.locator('.editor.modified .view-lines').first().click();
  await page.keyboard.type('zzz');
  await page.waitForTimeout(200);
  check('a read-only diff takes no typing', (await textOf(reading, 'modified')) === before);
  check('the field is marked read-only', await reading.locator('.mx-monaco-diff-editor').evaluate((field) => field.hasAttribute('data-readonly')));

  // Leaving the page disposes the editors.
  await page.locator('.docs-topnav a', { hasText: 'Overview' }).click();
  await page.waitForFunction(() => !document.querySelector('.mx-monaco-diff-editor'));
  check('leaving the page leaves no diff editor behind', (await page.locator('.monaco-diff-editor').count()) === 0);
};
