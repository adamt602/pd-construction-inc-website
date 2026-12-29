import { formEndpoints } from '../../src/config/site';
import { expect, test } from './fixtures';

test.describe('inquiry form', () => {
  test.beforeEach(({ page }) => page.goto('/contact/'));

  test('explains what is missing and focuses the first problem', async ({ page }) => {
    await page.getByLabel('Phone').fill('661');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText('Please enter at least two characters.')).toBeVisible();
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
    await expect(page.getByText('Please enter a valid phone number.')).toBeVisible();
    await expect(page.getByLabel('Name', { exact: false }).first()).toBeFocused();
  });

  test('sends a complete inquiry and confirms it', async ({ page }) => {
    let submission = '';
    await page.route(formEndpoints.inquiry, async (route) => {
      submission = route.request().postData() ?? '';
      await route.fulfill({
        json: { ok: true },
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    });
    await page.getByLabel('Name', { exact: false }).first().fill('Test Visitor');
    await page.locator('#contact-email').fill('visitor@example.com');
    await page.getByLabel('Phone').pressSequentially('6615550100');
    await expect(page.getByLabel('Phone')).toHaveValue('(661) 555-0100');
    await page.getByLabel('Project type').selectOption('residential');
    await page.getByLabel('About the project').fill('A new home');
    await page.getByRole('button', { name: 'Send', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Thank you.' })).toBeVisible();
    for (const value of ['Test Visitor', 'visitor@example.com', '(661) 555-0100', 'residential']) {
      expect(submission).toContain(value);
    }
  });

  test('keeps the visitor’s text when sending fails', async ({ page, failures }) => {
    await page.route(formEndpoints.inquiry, (route) => route.abort());
    await page.getByLabel('Name', { exact: false }).first().fill('Test Visitor');
    await page.locator('#contact-email').fill('visitor@example.com');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByText(/could not send your inquiry/)).toBeVisible();
    await expect(page.getByLabel('Name', { exact: false }).first()).toHaveValue('Test Visitor');
    failures.length = 0; // The aborted request is logged by the browser.
  });
});

test('phone, email and directions links are correct', async ({ page }) => {
  await page.goto('/contact/');
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: '661.269.1899' })).toHaveAttribute(
    'href',
    'tel:+16612691899',
  );
  await expect(main.getByRole('link', { name: 'office@pdconstructioninc.com' })).toHaveAttribute(
    'href',
    'mailto:office@pdconstructioninc.com',
  );
  await expect(main.getByRole('link', { name: /Open directions/ })).toHaveAttribute(
    'href',
    /16654%20Soledad%20Canyon%20Rd/,
  );
});

test('newsletter form validates and confirms', async ({ page }) => {
  await page.goto('/');
  const email = page.getByLabel('Email for quarterly updates');
  await email.fill('nope');
  await page.getByRole('button', { name: 'Join' }).click();
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
  await email.fill('visitor@example.com');
  await page.getByRole('button', { name: 'Join' }).click();
  await expect(page.getByText('Check your inbox to confirm')).toBeVisible();
});
