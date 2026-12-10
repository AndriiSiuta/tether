import { expect, test } from '@playwright/test';

test('an order without a reference shows the field as invalid', async ({ page }) => {
  await page.goto('/orders/new');
  await page.getByRole('button', { name: 'Save order' }).click();

  await expect(page.getByText('Reference is required')).toBeVisible();
  await expect(page.getByLabel('Reference')).toHaveCSS('border-color', 'rgb(220, 38, 38)');
  await expect(page.getByText('Order reference')).toHaveCSS('color', 'rgb(220, 38, 38)');
});
