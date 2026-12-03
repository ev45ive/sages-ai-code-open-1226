import { PRODUCT_NAME, TEST_USER, expect, test } from './fixtures'
import { ProductCard } from './pages/product-card'

test('guest adds product to cart, logs in and sees the product in cart', async ({
  page,
  header,
  loginPage,
}) => {
  await header.expectGuest()

  await page.goto('/products')
  await new ProductCard(page, PRODUCT_NAME).addToCart()

  await page.goto('/cart')
  await expect(page.getByRole('heading', { name: /Koszyk \(\d+ szt\.\)/ })).toBeVisible()
  await expect(page.getByText(PRODUCT_NAME, { exact: true })).toBeVisible()

  await header.goToLogin()
  await loginPage.signIn(TEST_USER.email, TEST_USER.password)

  await expect(page).toHaveURL(/\/$/)
  await header.expectLoggedInAs(TEST_USER.name)

  await header.goToCart()
  await expect(page.getByRole('heading', { name: /Koszyk \(\d+ szt\.\)/ })).toBeVisible()
  await expect(page.getByText(PRODUCT_NAME, { exact: true })).toBeVisible()
})
