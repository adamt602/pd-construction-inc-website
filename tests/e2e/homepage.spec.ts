import { expect, test } from './fixtures';

test('hero photographs rotate without loading up front', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const slides = page.locator('[data-hero-slides] > img');
  await expect(slides.first()).toHaveClass(/is-active/);
  await expect(slides).toHaveCount(2);
  await expect
    .poll(() => slides.nth(1).evaluate((image: HTMLImageElement) => image.complete), {
      timeout: 20_000, // A real download when testing the live site.
    })
    .toBe(true);
  await page.clock.runFor(6100);
  await expect(slides.nth(1)).toHaveClass(/is-active/);
  await expect(slides.first()).not.toHaveClass(/is-active/);
});

test('figures count up to their real values', async ({ page }) => {
  await page.goto('/');
  const figures = page.locator('[data-count-up-group] dd');
  await figures.first().scrollIntoViewIfNeeded();
  await expect(figures).toHaveText([/14\s*\+/, /150\s*\+/, /50\s*\+/, /1/]);
});

test('before and after comparison responds to pointer and keyboard', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider', { name: /before and after/ });
  await slider.scrollIntoViewIfNeeded();
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.25, box.y + 200, { steps: 4 });
  await page.mouse.up();
  await expect(slider).toHaveAttribute('aria-valuenow', '25');
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuenow', '29');
  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuenow', '98');
});

test('questions open one at a time', async ({ page }) => {
  await page.goto('/');
  const questions = page.locator('details');
  await expect(questions.first()).toHaveAttribute('open');
  await questions.nth(1).locator('summary').click();
  await expect(questions.nth(1)).toHaveAttribute('open');
  await expect(questions.first()).not.toHaveAttribute('open');
});

test('nothing stays hidden after scrolling through the page', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll('main [data-reveal]')].filter(
            (element) => getComputedStyle(element).opacity !== '1',
          ).length,
      ),
    )
    .toBe(0);
});

test('content is visible without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const page = await context.newPage();
  await page.goto('/');
  for (const text of ['Projects', 'How we’re different', 'Preconstruction']) {
    await expect(page.getByRole('heading', { name: text }).first()).toHaveCSS('opacity', '1');
  }
  await context.close();
});

test('client reviews move by themselves and pause for reading', async ({ page, isMobile }) => {
  await page.goto('/');
  const reviews = page.getByRole('region', { name: 'Client reviews' });
  await reviews.scrollIntoViewIfNeeded();
  const track = reviews.locator('.track');
  await expect(track).toHaveCSS('animation-play-state', 'running');
  if (isMobile) return;
  await reviews.hover();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
});

test('the house goes up with the scroll and ends finished', async ({ page }) => {
  await page.goto('/');
  const house = page.locator('[data-house]');
  const upcoming = page.locator('[data-house-phases] > .is-upcoming');
  const unfinished = () =>
    house.evaluate(
      (element) =>
        [...element.querySelectorAll('[data-build]:not([data-until])')].filter(
          (part) => getComputedStyle(part).opacity !== '1',
        ).length,
    );
  await expect(upcoming).toHaveCount(5);
  expect(await unfinished()).toBeGreaterThan(5);

  await house.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await page.evaluate(() => window.scrollBy({ top: 40, behavior: 'instant' }));
  await expect(upcoming).toHaveCount(0);
  await expect.poll(unfinished).toBe(0);
});

test('reduced motion shows the finished house at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-house-phases] > .is-upcoming')).toHaveCount(0);
  await expect(page.locator('[data-house] .light').first()).toHaveCSS('opacity', '1');
});
