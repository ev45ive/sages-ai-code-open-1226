import type { Page } from 'playwright/test'

export class LoginPage {
  constructor(private readonly page: Page) {}

  async signIn(email: string, password: string) {
    await this.page.getByLabel('E-mail').fill(email)
    await this.page.getByLabel('Hasło').fill(password)
    await this.page.getByRole('button', { name: 'Zaloguj się' }).click()
  }
}
