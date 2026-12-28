import { expect, test } from './fixtures';

test('hero photographs rotate without loading up front', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const slides = page.locator('[data-hero-slides] > img');
  await expect(slides.first()).toHaveClass(/is-active/);
  await expect(slides).toHaveCount(2);
  await expect
    .poll(() => slides.nth(1).evaluate((image: HTMLImageElement) => image.complete))
    .toBe(true);
  await page.clock.runFor(6100);
  await expect(slides.nth(1)).toHaveClass(/is-active/);
  await expect(slides.first()).not.toHaveClass(/is-active/);
});

test('figures count up to their real values', async ({ page }) => {
  await page.goto('/');
  const figures = page.locator('#numbers dd');
  await figures.first().scrollIntoViewIfNeeded();
  await expect(figures).toHaveText([/14\s*\+/, /150\s*\+/, /50\s*\+/, /1/]);
});

test('before and after comparison responds to pointer and keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'plays by itself on phones');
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
  const questions = page.locator('#questions details');
  await expect(questions.first()).toHaveAttribute('open');
  await questions.nth(1).locator('summary').click();
  await expect(questions.nth(1)).toHaveAttribute('open');
  await expect(questions.first()).not.toHaveAttribute('open');
});

test('content is visible without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL! });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#capabilities li').first()).toHaveCSS('opacity', '1');
  await context.close();
});
