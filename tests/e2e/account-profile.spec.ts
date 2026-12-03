import { TEST_USER, expect, test } from './fixtures'

test('guest is redirected from profile to login', async ({ header, profilePage }) => {
  await header.expectGuest()

  await profilePage.goto()

  await profilePage.expectRedirectedToLogin()
})

test('logged-in user sees own name and email on profile', async ({
  page,
  header,
  loginPage,
  profilePage,
}) => {
  await page.goto('/login')
  await loginPage.signIn(TEST_USER.email, TEST_USER.password)
  await expect(page).toHaveURL(/\/$/)

  await header.goToProfile()

  await profilePage.expectProfile(TEST_USER.name, TEST_USER.email)
})

test('logged-out user cannot see profile until logging in again', async ({
  page,
  header,
  loginPage,
  profilePage,
}) => {
  await page.goto('/login')
  await loginPage.signIn(TEST_USER.email, TEST_USER.password)
  await expect(page).toHaveURL(/\/$/)
  await header.expectLoggedInAs(TEST_USER.name)

  await header.logout()

  await profilePage.goto()
  await profilePage.expectRedirectedToLogin()

  // Login from the redirect returns the user to the profile (`next` param).
  await loginPage.signIn(TEST_USER.email, TEST_USER.password)
  await profilePage.expectProfile(TEST_USER.name, TEST_USER.email)
})
