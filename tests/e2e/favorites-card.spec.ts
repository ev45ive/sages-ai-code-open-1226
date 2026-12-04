import { PRODUCT_NAME, TEST_USER, expect, test } from './fixtures'
import { ProductCard } from './pages/product-card'

test.beforeEach(async ({ page, header, loginPage }) => {
  await page.goto('/login')
  await loginPage.signIn(TEST_USER.email, TEST_USER.password)
  await header.expectLoggedInAs(TEST_USER.name)
})

test('K1: heart on a product card adds the product to account favorites', async ({ page }) => {
  await page.goto('/products')
  const card = new ProductCard(page, PRODUCT_NAME)
  await card.ensureFavorite(false)

  await card.toggleFavorite()
  await card.expectFavorite(true)

  // Reload renders the state from the database
  await page.reload()
  await card.expectFavorite(true)

  await card.ensureFavorite(false)
})

test('K1: favorite added on a home page card is saved on the account', async ({ page }) => {
  await page.goto('/')
  const heading = page.getByRole('heading', { level: 3 }).first()
  await expect(heading).toBeVisible()
  const card = new ProductCard(page, await heading.innerText())
  await card.ensureFavorite(false)

  await card.toggleFavorite()
  await card.expectFavorite(true)

  await page.reload()
  await card.expectFavorite(true)

  await card.ensureFavorite(false)
})
