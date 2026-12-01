// The site's language with the real engine: the content and the kit's strings follow the picker live, the engine's
// own texts come up in the language after a reload, and English comes back. The stored language is cleared at the
// end: the checks that run after this one read the site in English.

export default async ({ page, base, check }) => {
  await page.goto(base + 'monaco-editor', { waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  const lead = page.locator('.docs-article p.lead');
  const overview = page.locator('.docs-topnav a').first();
  check('the site is English by default', (await lead.textContent()).startsWith('A code editor as a field') && (await overview.textContent()) === 'Overview');

  // The language menu in the top bar; its own label is the thing it changes, so it is found by its current name.
  const pick = async (menuName, language) => {
    await page.locator('.docs-topbar__tools').getByRole('button', { name: menuName, exact: true }).click();
    await page.getByRole('menuitemcheckbox', { name: language }).click();
    await page.waitForTimeout(400);
  };

  await page.evaluate(() => (window.__noReload = true));
  await pick('Language', 'Türkçe');
  check('the lead paragraph turns Turkish at once', (await lead.textContent()).startsWith('Field olarak bir kod editörü'), await lead.textContent());
  check('the frame too: a nav label, the title, the lang attribute', (await overview.textContent()) === 'Genel bakış' && (await page.locator('h1').textContent()) === 'MonacoEditor' && (await page.locator('html').getAttribute('lang')) === 'tr');
  check('without a reload', await page.evaluate(() => window.__noReload === true));
  check('the code in a text stays as it is', await page.evaluate(() => [...document.querySelectorAll('.docs-article p code')].some((c) => c.textContent === 'x-model')));
  check('the table heads and cells follow', await page.evaluate(() => [...document.querySelectorAll('.docs-article th')].some((t) => t.textContent === 'Açıklama') && [...document.querySelectorAll('.docs-article td')].some((t) => t.textContent.includes('bkz. Field'))));

  // The kit's own strings switch with the site: an empty required editor fails with the kit's Turkish message.
  const validated = page.locator('.docs-example').nth(3);
  await validated.getByRole('button', { name: 'Save' }).click();
  await page.waitForFunction((el) => el.querySelector('.mx-field__message')?.textContent === 'Bu alan zorunludur.', await validated.locator('.mx-monaco-editor').elementHandle());
  check('a kit string is Turkish too', true);

  // The engine reads its own texts once, as it loads: after a reload in Turkish they are Turkish.
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('.mx-monaco-editor .monaco-editor');
  check('the language is kept over a reload', (await lead.textContent()).startsWith('Field olarak bir kod editörü'));
  const bound = page.locator('.docs-example').nth(0);
  await bound.locator('.mx-monaco-field__host .view-lines').click();
  await page.keyboard.press('Control+f');
  await page.waitForSelector('.find-widget');
  const find = bound.locator('.find-widget .monaco-findInput textarea, .find-widget .monaco-findInput input').first();
  check("the engine's find box is Turkish after the reload", (await find.getAttribute('placeholder')) === 'Bul' && (await find.getAttribute('aria-label')) === 'Bul', `${await find.getAttribute('placeholder')}`);
  await page.keyboard.press('Escape');

  // English again, and nothing stored: the checks after this one read the site in English.
  await pick('Dil', 'English');
  check('English comes back', (await lead.textContent()).startsWith('A code editor as a field') && (await overview.textContent()) === 'Overview' && (await page.locator('html').getAttribute('lang')) === 'en');
  await page.evaluate(() => localStorage.removeItem('mx-monaco-docs-language'));
  check('no language stays stored', await page.evaluate(() => localStorage.getItem('mx-monaco-docs-language') === null));
};
