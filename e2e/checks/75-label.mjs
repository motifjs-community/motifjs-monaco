// The label of an editor in a design language whose fields float their labels: the engine fills the box, so the label
// stays above it and never lies over the text; a label asked to float does the same. The stored design language is
// cleared at the end: the checks that run after this one read the site in its own look.

export default async ({ page, base, check }) => {
  await page.evaluate(() => localStorage.setItem('mx-monaco-docs-design-language', 'material'));
  try {
    await page.goto(base + 'monaco-editor', { waitUntil: 'load' });
    const field = page.locator('.mx-monaco-editor').first();
    await field.locator('.monaco-editor .view-lines').waitFor();
    // The fields read what the language sets for them with a round of the page's measures.
    await page.waitForTimeout(600);
    const language = await page.evaluate(() => document.documentElement.getAttribute('data-design-language'));
    const place = () =>
      field.evaluate((el) => {
        const rect = (selector) => el.querySelector(selector).getBoundingClientRect();
        const label = rect(':scope > .mx-field__label');
        const box = rect(':scope > .mx-field__box');
        const host = rect('.mx-monaco-field__host');
        return { mode: el.getAttribute('data-label-mode'), above: label.bottom <= box.top + 1, gap: Math.round(box.top - label.bottom), fills: host.width >= box.width - 4 && host.height >= box.height - 4 };
      });
    const drawn = await place();
    check('in a language of floating labels the editor keeps its label above its box', language === 'material' && drawn.mode === 'top' && drawn.above, `${JSON.stringify(drawn)} (${language})`);
    check('and the engine the whole box', drawn.fills, JSON.stringify(drawn));
    await field.evaluate((el) => el.setAttribute('data-label-mode', 'floating'));
    await page.waitForTimeout(300);
    const asked = await place();
    check('a label asked to float stays above the box too, as far from it', asked.above && asked.fills && asked.gap === drawn.gap, `${JSON.stringify(asked)} / ${JSON.stringify(drawn)}`);
  } finally {
    await page.evaluate(() => localStorage.removeItem('mx-monaco-docs-design-language'));
  }
};
