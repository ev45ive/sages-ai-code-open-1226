import { expect, type Page } from 'playwright/test'

export class ProfilePage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/account/profile')
  }

  async expectProfile(name: string, email: string) {
    await expect(this.page).toHaveURL(/\/account\/profile$/)
    await expect(this.page.getByRole('heading', { name: 'Profil' })).toBeVisible()
    const paragraphs = this.page.getByRole('paragraph')
    await expect(paragraphs.filter({ hasText: /^Imię i nazwisko$/ })).toBeVisible()
    await expect(paragraphs.getByText(name, { exact: true })).toBeVisible()
    await expect(paragraphs.filter({ hasText: /^Adres e-mail$/ })).toBeVisible()
    await expect(paragraphs.getByText(email, { exact: true })).toBeVisible()
  }

  async expectRedirectedToLogin() {
    await expect(this.page).toHaveURL(/\/login\?next=/)
    await expect(this.page.getByRole('heading', { name: 'Zaloguj się' })).toBeVisible()
  }
}
