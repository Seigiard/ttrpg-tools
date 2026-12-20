import { expect, test } from '@playwright/test';

test('copies a custom game system from a restored mobile draft', async ({ context, page }) => {
  // #given
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/announcement/');
  await page.locator('astro-island:not([ssr])').first().waitFor({ state: 'attached' });
  await page.getByLabel('Название игры').fill('Лунный свет');
  await page.getByLabel('Дата', { exact: true }).fill('2027-01-03');
  await page.getByLabel('Игровая система').fill('Into the Odd (Remastered)');

  // #when
  await page.reload();
  await page.getByRole('button', { name: 'Анонс', exact: true }).click();
  await page.getByRole('button', { name: 'Скопировать анонс' }).click();

  // #then
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const post = await navigator.clipboard.readText();
        return post.split('\n').find((line) => line.startsWith('🎮'));
      }),
    )
    .toBe('🎮Игровая система: Into the Odd (Remastered)');
});
