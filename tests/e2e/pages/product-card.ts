import { expect, type Locator, type Page } from 'playwright/test'

// The card has no list/article role, so it is located by its product heading.
export class ProductCard {
  readonly root: Locator
  private readonly addToCartButton: Locator
  private readonly favoriteButton: Locator

  constructor(
    private readonly page: Page,
    productName: string
  ) {
    this.root = page
      .locator('div.group')
      .filter({ has: page.getByRole('heading', { name: productName, exact: true }) })
    this.addToCartButton = this.root.getByRole('button', { name: 'Dodaj do koszyka' })
    this.favoriteButton = this.root.getByRole('button', {
      name: /^(Dodaj do|Usuń z) ulubionych$/,
    })
  }

  async addToCart() {
    await this.addToCartButton.click()
  }

  // Waits for the Server Action response, so a following reload cannot abort the save.
  async toggleFavorite() {
    const saved = this.page.waitForResponse(
      (response) => response.request().headers()['next-action'] !== undefined
    )
    await Promise.all([saved, this.favoriteButton.click()])
  }

  async expectFavorite(pressed: boolean) {
    await expect(this.favoriteButton).toHaveAttribute('aria-pressed', String(pressed))
    await expect(this.favoriteButton).toHaveAccessibleName(
      pressed ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'
    )
  }

  async ensureFavorite(pressed: boolean) {
    await expect(this.favoriteButton).toHaveAttribute('aria-pressed', /^(true|false)$/)
    if ((await this.favoriteButton.getAttribute('aria-pressed')) !== String(pressed)) {
      await this.toggleFavorite()
    }
    await this.expectFavorite(pressed)
  }

  async expectVisible() {
    await expect(this.root).toBeVisible()
  }
}
