import { expect, test } from './fixtures';

const visibleProjects = '#project-list > :not([hidden])';

test('projects can be filtered by category', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator(visibleProjects)).toHaveCount(15);

  const cultural = page.getByRole('button', { name: /^Cultural/ });
  await cultural.click();
  await expect(cultural).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(visibleProjects)).toHaveCount(3);
  await expect(page.getByRole('status').filter({ hasText: 'shown' })).toHaveText('3 shown');
});

test('a project card leads to its page and on to the next project', async ({ page }) => {
  await page.goto('/projects/');
  await page
    .locator('#project-list')
    .getByRole('link', { name: 'View Project: Coop Editorial' })
    .click();
  await expect(page).toHaveURL('/projects/coop-editorial/');
  await expect(page.locator('h1')).toHaveText('Coop Editorial');
  await expect(page.getByRole('region', { name: 'Gallery' }).locator('img')).toHaveCount(4);
  await page.getByRole('link', { name: 'Monique Lhuillier Flagship' }).click();
  await expect(page).toHaveURL('/projects/lhuillier-flagship/');
});

test('project films are present', async ({ page }) => {
  await page.goto('/projects/carne-y-arena/');
  await expect(page.locator('iframe[title="CARNE y ARENA"]')).toHaveAttribute('src', /ZAl7pwMVs04/);
  await page.goto('/projects/house-that-america-built/');
  const duration = page.locator('video').evaluate(
    (video: HTMLVideoElement) =>
      new Promise<number>((resolve, reject) => {
        video.onloadedmetadata = () => resolve(video.duration);
        video.onerror = () => reject(new Error('The film could not be loaded'));
        video.load();
      }),
  );
  // Bundled Chromium may lack the H.264 decoder, so presence of the file is checked instead.
  await duration.catch(async () => {
    const response = await page.request.head('/videos/the-house-that-america-built.mp4');
    expect(response.ok()).toBe(true);
  });
});
