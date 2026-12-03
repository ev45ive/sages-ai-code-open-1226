import { expect, test } from './fixtures'

test('header shows logo and main navigation', async ({ page, header }) => {
  await page.goto('/')

  await expect(header.banner).toBeVisible()
  await expect(header.banner.getByRole('link', { name: 'ShopEasy' })).toBeVisible()
  await expect(header.banner.getByRole('link', { name: 'Produkty' })).toBeVisible()
  await expect(header.banner.getByRole('link', { name: /Koszyk/ })).toBeVisible()
})
