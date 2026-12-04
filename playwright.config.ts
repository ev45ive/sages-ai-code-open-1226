import 'dotenv/config'
import { defineConfig } from 'playwright/test'

// PORT comes from the workspace .env (factory worktrees) or the shell; default stays 3000.
const port = process.env.PORT ?? '3000'
const baseURL = `http://localhost:${port}`

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  retries: 0,
  timeout: 90000,
  expect: { timeout: 15000 },
  reporter: [['list'], ['json', { outputFile: '.workshop/e2e-results.json' }]],
  use: {
    baseURL,
    browserName: 'chromium',
    headless: process.env.E2E_HEADLESS === '1',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120000,
  },
})
