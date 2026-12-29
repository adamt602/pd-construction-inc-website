import { expect, test } from './fixtures';

const photographs = '[data-gallery] > :not([hidden]) button';

test.beforeEach(({ page }) => page.goto('/gallery/'));

test('filtering shows every photograph of a project', async ({ page }) => {
  const overview = await page.locator(photographs).count();
  await page.getByRole('button', { name: /^Westridge Residence \d+$/ }).click();
  await expect(page.locator(photographs)).toHaveCount(92);
  await page.getByRole('button', { name: /^All \d+$/ }).click();
  await expect(page.locator(photographs)).toHaveCount(overview);
});

test('the viewer can be operated by keyboard and pointer', async ({ page }) => {
  await page.getByRole('button', { name: /^Coop Editorial \d+$/ }).click();
  await page.locator(photographs).first().click();

  const viewer = page.getByRole('dialog', { name: 'Photograph viewer' });
  const photograph = viewer.locator('img');
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText('01 / 05')).toBeVisible();
  await expect
    .poll(() => photograph.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);

  const firstAlt = await photograph.getAttribute('alt');
  await page.keyboard.press('ArrowRight');
  await expect(viewer.getByText('02 / 05')).toBeVisible();
  await expect(photograph).not.toHaveAttribute('alt', firstAlt!);
  await viewer.getByRole('button', { name: 'Previous photograph' }).click();
  await viewer.getByRole('button', { name: 'Previous photograph' }).click();
  await expect(viewer.getByText('05 / 05')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(page.locator(photographs).last()).toBeFocused();

  await page.locator(photographs).first().click();
  await viewer.getByRole('button', { name: 'Close' }).click();
  await expect(viewer).toBeHidden();
});
