import { expect, test } from 'playwright/test'

const PRODUCT_NAME = 'T-shirt bawełniany BasicTee'
const USER_EMAIL = 'test@shopeasy.pl'
const USER_PASSWORD = 'Test1234!'

test('guest adds product to cart, logs in and sees the product in cart', async ({ page }) => {
  await page.goto('/')

  const header = page.locator('header')
  await expect(header.getByRole('link', { name: 'Zaloguj się' })).toBeVisible()
  await expect(header.getByRole('link', { name: 'Zarejestruj' })).toBeVisible()

  await page.goto('/products')
  const productCard = page
    .locator('div')
    .filter({ has: page.getByText(PRODUCT_NAME, { exact: true }) })
    .filter({ has: page.getByRole('button', { name: 'Dodaj do koszyka' }) })
    .last()
  await productCard.getByRole('button', { name: 'Dodaj do koszyka' }).click()

  await page.goto('/cart')
  await expect(page.getByText(PRODUCT_NAME)).toBeVisible()

  await header.getByRole('link', { name: 'Zaloguj się' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('E-mail').fill(USER_EMAIL)
  await page.getByLabel('Hasło').fill(USER_PASSWORD)
  await page.getByRole('button', { name: 'Zaloguj się' }).click()

  await expect(page).toHaveURL(/\/$/)
  await expect(header.getByRole('button', { name: 'Wyloguj' })).toBeVisible()

  await header.getByRole('link', { name: /Koszyk/ }).click()
  await expect(page).toHaveURL(/\/cart$/)
  await expect(page.getByRole('heading', { name: /Koszyk \(\d+ szt\.\)/ })).toBeVisible()
  await expect(page.getByText(PRODUCT_NAME)).toBeVisible()
})
