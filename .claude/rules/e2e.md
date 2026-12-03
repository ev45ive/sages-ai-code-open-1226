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
- Dane testowe: użytkownik `test@shopeasy.pl` / `Test1234!` (konto aktywne, `emailVerified: true`), źródło: [seed.ts](../../prisma/seed.ts) (blok „Testowy użytkownik”, ok. linia 215). Seed uruchamiasz `npm run seed` (skrypt `tsx prisma/seed.ts`, [package.json](../../package.json)). Seed czyści tabelę `user` i ponownie tworzy użytkowników.
- Schemat bazy: [schema.prisma](../../prisma/schema.prisma) (SQLite).
- TODO: konwencja nazw plików `*.spec.ts`, reset stanu (`app/api/workshop/browser-reset`).
