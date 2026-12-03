import { expect, type Locator, type Page } from 'playwright/test'

// The card has no list/article role, so it is located by its product heading.
export class ProductCard {
  readonly root: Locator
  private readonly addToCartButton: Locator

  constructor(page: Page, productName: string) {
    this.root = page
      .locator('div.group')
      .filter({ has: page.getByRole('heading', { name: productName, exact: true }) })
    this.addToCartButton = this.root.getByRole('button', { name: 'Dodaj do koszyka' })
  }

  async addToCart() {
    await this.addToCartButton.click()
  }

  async expectVisible() {
    await expect(this.root).toBeVisible()
  }
}
