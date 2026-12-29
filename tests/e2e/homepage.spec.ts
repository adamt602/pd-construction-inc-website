import type { Page } from '@playwright/test';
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

test.describe('house animation', () => {
  const title = '[data-house-phase]';
  const seeHouse = (page: Page) =>
    page
      .locator('[data-house]')
      .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));

  test('waits to be seen, then plays by itself to the finished house', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const upcoming = page.locator('[data-house-phases] > .is-upcoming');
    await page.clock.runFor(5000);
    await expect(page.locator(title)).toHaveText('01 Discovery');

    await seeHouse(page);
    await expect(async () => {
      await page.clock.runFor(1000);
      await expect(page.locator(title)).toHaveText('02 Preconstruction', { timeout: 50 });
    }).toPass();
    await expect(upcoming).toHaveCount(4);

    await page.clock.runFor(46_000);
    await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible();
    await expect(upcoming).toHaveCount(0);
    const unfinished = await page
      .locator('[data-house] [data-build]:not([data-until])')
      .evaluateAll(
        (parts) => parts.filter((part) => getComputedStyle(part).opacity !== '1').length,
      );
    expect(unfinished).toBe(0);
    const leftovers = await page
      .locator('[data-house] :is([data-until], [data-machine])')
      .evaluateAll(
        (parts) => parts.filter((part) => getComputedStyle(part).opacity !== '0').length,
      );
    expect(leftovers).toBe(0);

    await page.getByRole('button', { name: 'Replay' }).click();
    await page.clock.runFor(500);
    await expect(page.locator(title)).toHaveText('01 Discovery');
  });

  test('can be paused', async ({ page }) => {
    await page.goto('/');
    await seeHouse(page);
    const progress = page.locator('[data-house-progress]');
    const start = await progress.getAttribute('style');
    await expect(progress).not.toHaveAttribute('style', start!);
    await page.getByRole('button', { name: 'Pause' }).click();
    const paused = await progress.getAttribute('style');
    await page.waitForTimeout(400);
    await expect(progress).toHaveAttribute('style', paused!);
    await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  });
});

test('reduced motion shows the finished house at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-house-phases] > .is-upcoming')).toHaveCount(0);
  await expect(page.locator('[data-house] .light').first()).toHaveCSS('opacity', '1');
});
