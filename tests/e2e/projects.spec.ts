import { expect, test } from './fixtures';

const visibleProjects = '#project-list > :not([hidden])';

test('projects can be filtered by type', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator(visibleProjects)).toHaveCount(15);
  const cultural = page.getByRole('button', { name: /^Cultural/ });
  await cultural.click();
  await expect(cultural).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(visibleProjects)).toHaveCount(3);
  // Switching quickly must not strand a card half-faded or out of place.
  await page.getByRole('button', { name: /^Commercial/ }).click();
  await page.getByRole('button', { name: /^All/ }).click();
  await expect(page.locator(visibleProjects)).toHaveCount(15);
  await expect
    .poll(() =>
      page
        .locator(visibleProjects)
        .evaluateAll((cards) => cards.slice(0, 2).map((card) => getComputedStyle(card).opacity)),
    )
    .toEqual(['1', '1']);
});

test('a project card leads to its page and on to the next project', async ({ page }) => {
  await page.goto('/projects/');
  await page
    .locator('#project-list')
    .getByRole('link', { name: 'View Project: Coop Editorial' })
    .click();
  await expect(page).toHaveURL('/projects/coop-editorial/');
  await expect(page.locator('h1')).toHaveText('Coop Editorial');
  await expect(page.locator('[data-photo-gallery] img')).toHaveCount(4);
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL('/projects/lhuillier-flagship/');
});

test('the full story is one click away', async ({ page }) => {
  await page.goto('/projects/coop-editorial/');
  const story = page.getByText('Nothing here came out of a catalog.');
  await expect(story).toBeHidden();
  await page.getByText('The full story').click();
  await expect(story).toBeVisible();
});

test('project films are present', async ({ page }) => {
  await page.goto('/projects/carne-y-arena/');
  await expect(page.locator('iframe[title="CARNE y ARENA"]')).toHaveAttribute('src', /ZAl7pwMVs04/);
  await page.goto('/projects/house-that-america-built/');
  const source = await page.locator('video').getAttribute('src');
  expect((await page.request.head(source!)).ok()).toBe(true);
});

test('project rows alternate sides, also after filtering', async ({ page, isMobile }) => {
  test.skip(isMobile, 'single column on phones');
  await page.goto('/projects/');
  const photoIsLeft = () =>
    page.locator(visibleProjects).evaluateAll((rows) =>
      rows.slice(0, 3).map((row) => {
        const [photo, text] = [...row.children].map((part) => part.getBoundingClientRect().left);
        return photo! < text!;
      }),
    );
  expect(await photoIsLeft()).toEqual([true, false, true]);
  await page.getByRole('button', { name: /^Cultural/ }).click();
  await expect.poll(photoIsLeft).toEqual([true, false, true]);
});

test('project photographs leave no empty space beneath them', async ({ page }) => {
  await page.goto('/');
  const gaps = await page
    .locator('article .media')
    .evaluateAll((frames) =>
      frames.map((frame) => frame.clientHeight - frame.querySelector('img')!.clientHeight),
    );
  for (const gap of gaps) expect(gap).toBeLessThanOrEqual(8);
});

test('links can open a filtered list, which survives going back', async ({ page }) => {
  await page.goto('/services/');
  await page.getByRole('link', { name: 'See homes' }).click();
  await expect(page.getByRole('button', { name: /^Residential/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator(visibleProjects)).toHaveCount(8);
  await page.getByRole('link', { name: 'View Project: Malibu Ranch House' }).click();
  await expect(page).toHaveURL('/projects/malibu-ranch-house/');
  await page.goBack();
  await expect(page.locator(visibleProjects)).toHaveCount(8);
});
