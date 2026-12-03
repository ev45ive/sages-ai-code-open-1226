---
paths:
  - "tests/**"
  - "playwright.config.ts"
---

# E2E (Playwright)

Szkielet do rozszerzania. Fakty ze źródłem; reszta = `TODO`.

- Konfiguracja: [playwright.config.ts](../../playwright.config.ts): `testDir: ./tests/e2e`, `workers: 1`, `baseURL` `http://localhost:3000`, przeglądarka Chromium (bundled, `headless: false`), serwer `npm run dev` (`reuseExistingServer: true`).
- Wyniki: `.workshop/e2e-results.json`; ślady i zrzuty przy błędach (`test-results/`, `playwright-report/` są w `.gitignore`).
- Fakt: katalog `tests/` obecnie nie istnieje; brak skryptu `test` w `package.json`.
- TODO: konwencja nazw plików `*.spec.ts`, dane testowe (seed), reset stanu (`app/api/workshop/browser-reset`).
