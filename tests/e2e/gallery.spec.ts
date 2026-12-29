import { expect, test } from './fixtures';

const photographs = '[data-photo-gallery] > :not([hidden]) > a';

test('filtering shows every photograph of a project', async ({ page }) => {
  await page.goto('/gallery/');
  const overview = await page.locator(photographs).count();
  await page.getByRole('button', { name: /^Westridge Residence \d+$/ }).click();
  await expect(page.locator(photographs)).toHaveCount(92);
  await page.getByRole('button', { name: /^All \d+$/ }).click();
  await expect(page.locator(photographs)).toHaveCount(overview);
});

test('the viewer shows the filtered photographs and works by keyboard and pointer', async ({
  page,
}) => {
  await page.goto('/gallery/');
  await page.getByRole('button', { name: /^Coop Editorial \d+$/ }).click();
  await page.locator(photographs).first().click();

  const viewer = page.getByRole('dialog');
  await expect(viewer.getByText('1 / 5')).toBeVisible();
  await expect(viewer.locator('.pswp__description')).toContainText('Coop Editorial');
  await expect
    .poll(() =>
      viewer
        .locator('.pswp__item[aria-hidden="false"] img.pswp__img:not(.pswp__img--placeholder)')
        .evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);

  await page.keyboard.press('ArrowRight');
  await expect(viewer.getByText('2 / 5')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(viewer.getByText('1 / 5')).toBeVisible();
  // The viewer ignores requests to close during its short opening animation.
  await expect(async () => {
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0, { timeout: 800 });
  }).toPass();

  await page.locator(photographs).first().click();
  await expect(async () => {
    await viewer.getByRole('button', { name: 'Close' }).click({ timeout: 800 });
    await expect(viewer).toHaveCount(0, { timeout: 800 });
  }).toPass();
});

test('project photographs open in the same viewer', async ({ page }) => {
  await page.goto('/projects/wild-beast-calarts/');
  await page.locator(photographs).first().click();
  await expect(page.getByRole('dialog').getByText('1 / 5')).toBeVisible();
});

test('large projects open with a selection and expand on request', async ({ page }) => {
  await page.goto('/projects/westridge-residence/');
  const visible = page.locator('[data-photo-gallery] > li:visible');
  await expect(visible).toHaveCount(12);
  await page.getByRole('button', { name: /^Show all \d+ photos$/ }).click();
  expect(await visible.count()).toBeGreaterThan(80);
  const last = visible.last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveCSS('opacity', '1');
});

test('tiles download right-sized files and leave no holes', async ({ page, isMobile }) => {
  await page.goto('/gallery/');
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
  const tiles = page.locator('[data-photo-gallery] > li:not([hidden])');
  for (let index = 0; index < 9; index += 1) {
    await expect(tiles.nth(index).locator('img')).toHaveClass(/is-loaded/);
  }
  const widths = await tiles.evaluateAll((items) =>
    items
      .slice(0, 9)
      .map((item) => Number(/-(\d+)\.webp/.exec(item.querySelector('img')!.currentSrc)?.[1])),
  );
  expect(Math.max(...widths)).toBeLessThanOrEqual(1280);
  if (isMobile) return;
  // The sixth and seventh photographs share a row of mixed shapes.
  const [wide, square] = await Promise.all([
    tiles.nth(5).boundingBox(),
    tiles.nth(6).boundingBox(),
  ]);
  expect(Math.abs(wide!.height - square!.height)).toBeLessThanOrEqual(2);
});

test('no gallery photograph is downloaded twice', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const size = /^(.+)-\d+\.webp$/.exec(new URL(request.url()).pathname);
    if (size) requests.push(size[1]!);
  });
  await page.goto('/gallery/');
  const image = page.locator('[data-photo-gallery] > li:not([hidden]) img').nth(11);
  await expect(image).toHaveClass(/is-loaded/);
  await page.waitForLoadState('networkidle');
  expect(requests.length).toBeGreaterThan(9);
  expect(requests.filter((name, index) => requests.indexOf(name) !== index)).toEqual([]);
});
