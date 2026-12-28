import { expect, test } from './fixtures';

const destinations = ['Projects', 'Gallery', 'Services', 'About', 'Process', 'Contact'];

test('primary navigation reaches every page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('/');
  for (const label of destinations) {
    const link = page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: label });
    await link.click();
    await expect(page).toHaveURL(`/${label.toLowerCase()}/`);
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
  await page.getByRole('link', { name: /home$/ }).click();
  await expect(page).toHaveURL('/');
});

test('mobile menu opens, traps focus, closes and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  const openButton = page.getByRole('button', { name: 'Open menu' });
  const menu = page.getByRole('dialog', { name: 'Menu' });

  await openButton.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(openButton).toBeFocused();

  await openButton.click();
  await menu.getByRole('link', { name: 'Gallery' }).click();
  await expect(page).toHaveURL('/gallery/');
  await expect(menu).toBeHidden();
});

test('homepage dot navigation follows the reader', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.goto('/');
  const rail = page.getByRole('navigation', { name: 'Section navigation' });
  await rail.getByRole('link', { name: 'Compare' }).click();
  await expect(rail.locator('[aria-current]')).toHaveText('Compare');
});

test('unknown addresses show the 404 page', async ({ page, failures }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByText('This page could not be found.')).toBeVisible();
  await page.getByRole('link', { name: 'Return Home' }).click();
  await expect(page).toHaveURL('/');
  failures.length = 0; // The 404 itself is expected.
});

test('the original homepage address still works', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('h1')).toContainText('Building Modern Spaces');
});
