import { expect, type Locator, type Page } from 'playwright/test'

export class ProductPage {
  readonly favoriteButton: Locator

  constructor(private readonly page: Page) {
    this.favoriteButton = page.getByRole('button', { name: /^(Dodaj do|Usuń z) ulubionych$/ })
  }

  async goto(slug: string) {
    await this.page.goto(`/products/${slug}`)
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
}
