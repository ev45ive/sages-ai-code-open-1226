import { test as base, expect } from 'playwright/test'
import { Header } from './pages/header'
import { LoginPage } from './pages/login-page'
import { ProfilePage } from './pages/profile-page'

export const TEST_USER = {
  email: 'test@shopeasy.pl',
  password: 'Test1234!',
  name: 'Jan Testowy',
}

export const PRODUCT_NAME = 'T-shirt bawełniany BasicTee'

type Fixtures = {
  header: Header
  loginPage: LoginPage
  profilePage: ProfilePage
}

export const test = base.extend<Fixtures>({
  // Each test starts with an empty guest cart (stored in localStorage).
  page: async ({ page }, use) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.removeItem('shopeasy-guest-cart'))
    await use(page)
  },
  header: async ({ page }, use) => {
    await use(new Header(page))
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page))
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page))
  },
})

export { expect }
