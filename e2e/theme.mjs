// The page's theme as the checks switch it. The kit's parts fade their colours (`transition`), so a switch shows its
// colours only once those fades end: a check that reads colours, or runs axe, sooner reads them on their way.

/** Waits until the colour transitions running in the page have ended. */
export async function coloursSettled(page) {
  // `getAnimations()` brings the styles up to date first: the transitions a switch just started are among them.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {}))));
}

/** Gives the page `theme` (`null`: its own again) and waits until the colour transitions it started have ended. */
export async function useTheme(page, theme) {
  await page.evaluate((t) => {
    if (t === null) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = t;
  }, theme);
  await coloursSettled(page);
}
