import AxeBuilder from '@axe-core/playwright';
import { expect, pages, test } from './fixtures';

for (const path of pages) {
  test(`${path} renders completely`, async ({ page }) => {
    // Downloads every photograph on the page, over the network when testing the live site.
    if (process.env.BASE_URL) test.slow();
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/PD Construction Inc\./);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://pdconstructioninc.com${path}`,
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(0);

    // Load every visible photograph and confirm that it decodes.
    const broken = await page.evaluate(async () => {
      const images = [...document.images].filter(
        (image) => image.src.startsWith(location.origin) && image.checkVisibility(),
      );
      for (const image of images) image.loading = 'eager';
      const results = await Promise.all(
        images.map((image) =>
          image.decode().then(
            () => '',
            () => image.currentSrc,
          ),
        ),
      );
      return results.filter(Boolean);
    });
    expect(broken, 'broken images').toEqual([]);
  });

  test(`${path} has no detectable accessibility problems`, async ({ page }) => {
    // Skips entrance animations, whose half-transparent frames would fail contrast checks.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).exclude('iframe').analyze();
    expect(
      violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.html).join('\n')}`),
    ).toEqual([]);
  });
}

test('photographs keep loading lazily below the first screen', async ({ page }) => {
  await page.goto('/gallery/');
  await page.waitForLoadState('load');
  const loaded = await page.evaluate(
    () =>
      performance.getEntriesByType('resource').filter(({ name }) => name.endsWith('.webp')).length,
  );
  const total = await page.locator('[data-photo-gallery] img').count();
  expect(total).toBeGreaterThan(150);
  expect(loaded).toBeLessThan(40);
});
