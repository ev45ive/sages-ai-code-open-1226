import { TEST_USER, test } from './fixtures'
import { ProductPage } from './pages/product-page'

const PRODUCT_SLUG = 'tshirt-basictee'

test.beforeEach(async ({ page, header, loginPage }) => {
  await page.goto('/login')
  await loginPage.signIn(TEST_USER.email, TEST_USER.password)
  await header.expectLoggedInAs(TEST_USER.name)
})

test('K2: heart on the product page adds the product to account favorites', async ({ page }) => {
  const productPage = new ProductPage(page)
  await productPage.goto(PRODUCT_SLUG)
  await productPage.ensureFavorite(false)

  await productPage.toggleFavorite()
  await productPage.expectFavorite(true)

  // Reload renders the state from the database
  await page.reload()
  await productPage.expectFavorite(true)

  await productPage.ensureFavorite(false)
})
