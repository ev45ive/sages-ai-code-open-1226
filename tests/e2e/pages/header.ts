import { expect, type Locator, type Page } from 'playwright/test'

export class Header {
  readonly banner: Locator

  constructor(private readonly page: Page) {
    this.banner = page.getByRole('banner')
  }

  async goToCart() {
    await this.banner.getByRole('link', { name: /Koszyk/ }).click()
    await expect(this.page).toHaveURL(/\/cart$/)
  }

  async goToLogin() {
    await this.banner.getByRole('link', { name: 'Zaloguj się' }).click()
    await expect(this.page).toHaveURL(/\/login$/)
  }

  async goToProfile() {
    await this.banner.getByRole('link', { name: /👤/ }).click()
    await expect(this.page).toHaveURL(/\/account\/profile$/)
  }

  async logout() {
    await this.banner.getByRole('button', { name: 'Wyloguj' }).click()
    await expect(this.page).toHaveURL(/\/login$/)
  }

  async expectGuest() {
    await expect(this.banner.getByRole('link', { name: 'Zaloguj się' })).toBeVisible()
    await expect(this.banner.getByRole('link', { name: 'Zarejestruj' })).toBeVisible()
  }

  async expectLoggedInAs(name: string) {
    await expect(this.banner.getByRole('link', { name: `👤 ${name}` })).toBeVisible()
    await expect(this.banner.getByRole('button', { name: 'Wyloguj' })).toBeVisible()
  }
}
