import { expect, test } from './fixtures';

const destinations = ['Projects', 'Gallery', 'Services', 'Process', 'About'];

test('primary navigation and contact button reach every page', async ({ page, isMobile }) => {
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
  await page.getByRole('banner').getByRole('link', { name: 'Contact us' }).click();
  await expect(page).toHaveURL('/contact/');
  await page.getByRole('link', { name: /home$/ }).click();
  await expect(page).toHaveURL('/');
});

test('phone number is one tap away on every screen size', async ({ page }) => {
  await page.goto('/about/');
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Call 661.269.1899' }),
  ).toHaveAttribute('href', 'tel:+16612691899');
});

test('mobile menu opens, closes, returns focus and navigates', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  const openButton = page.getByRole('button', { name: 'Menu', exact: true });
  const menu = page.getByRole('dialog', { name: 'Menu' });

  await openButton.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(openButton).toBeFocused();

  await openButton.click();
  await menu.getByRole('link', { name: 'Contact us' }).click();
  await expect(page).toHaveURL('/contact/');
  await expect(menu).toBeHidden();
});

test('unknown addresses show the 404 page', async ({ page, failures }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to the homepage' }).click();
  await expect(page).toHaveURL('/');
  failures.length = 0; // The 404 itself is expected.
});

test('the original homepage address still works', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('h1')).toContainText('Building Modern Spaces');
});
