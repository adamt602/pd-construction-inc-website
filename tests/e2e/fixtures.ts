import { test as base, expect } from '@playwright/test';

export const pages = [
  '/',
  '/projects/',
  '/projects/wild-beast-calarts/',
  '/projects/westridge-residence/',
  '/projects/carne-y-arena/',
  '/projects/house-that-america-built/',
  '/gallery/',
  '/services/',
  '/about/',
  '/process/',
  '/contact/',
  '/privacy/',
];

/**
 * Fails a test on script errors or failed first-party requests. Third-party embeds
 * are stubbed so results never depend on someone else's server, and no test can
 * send a real inquiry.
 */
export const test = base.extend<{ failures: string[] }>({
  failures: [
    async ({ page, baseURL }, use) => {
      const { origin } = new URL(baseURL!);
      const failures: string[] = [];
      await page.route(
        (url) => url.origin !== origin,
        (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '' }),
      );
      page.on('pageerror', (error) => failures.push(`script error: ${error.message}`));
      page.on('console', (message) => {
        if (message.type() === 'error') failures.push(`console: ${message.text()}`);
      });
      page.on('response', (response) => {
        if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
      });
      await use(failures);
      expect(failures).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
