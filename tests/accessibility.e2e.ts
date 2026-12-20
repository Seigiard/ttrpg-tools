import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/announcement/',
  '/mausritter/encounters/',
  '/mausritter/locations/',
  '/mausritter/weather/',
  '/paper-minis/',
  '/the-black-hack/prices/',
];

for (const route of routes) {
  test(`${route} passes axe accessibility checks`, async ({ page }) => {
    // #given
    await page.goto(route);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);

    // #when
    const { violations } = await new AxeBuilder({ page }).analyze();

    // #then
    expect(violations).toEqual([]);
  });
}
