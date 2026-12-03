import { expect, test } from 'playwright/test'

test('header shows logo and main navigation', async ({ page }) => {
  await page.goto('/')

  const header = page.locator('header')
  await expect(header).toBeVisible()
  await expect(header.getByRole('link', { name: 'ShopEasy' })).toBeVisible()
  await expect(header.getByRole('link', { name: 'Produkty' })).toBeVisible()
  await expect(header.getByRole('link', { name: /Koszyk/ })).toBeVisible()
})
