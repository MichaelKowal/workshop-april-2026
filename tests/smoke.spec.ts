import { test, expect } from '@playwright/test';

test('app loads with a title and renders the map container', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Workshop/);
  await expect(page.getByTestId('map-container')).toBeVisible();
});
