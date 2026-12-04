---
paths:
  - "tests/**"
  - "playwright.config.ts"
---

# E2E (Playwright)

Szkielet do rozszerzania. Fakty ze źródłem; reszta = `TODO`.

- Konfiguracja: [playwright.config.ts](../../playwright.config.ts): `testDir: ./tests/e2e`, `workers: 1`, `baseURL` `http://localhost:${PORT}` (domyślnie 3000; `PORT` z `.env` workspace'u lub powłoki), przeglądarka Chromium (bundled, `headless: false`, `E2E_HEADLESS=1` włącza headless), serwer `npm run dev` (`reuseExistingServer: true`).
- Wyniki: `.workshop/e2e-results.json`; ślady i zrzuty przy błędach (`test-results/`, `playwright-report/` są w `.gitignore`).
- Fakt: skrypt `test` w `package.json` uruchamia tylko testy integracyjne (Vitest, `tests/integration/`, [commands.md](../instructions/commands.md)); E2E uruchamiasz `npx playwright test <ścieżka>`.
- Struktura: [tests/e2e/](../../tests/e2e/) zawiera `*.spec.ts`, [fixtures.ts](../../tests/e2e/fixtures.ts) (`test`, `expect`, stałe `TEST_USER`, `PRODUCT_NAME`) i `pages/` (page objects / harnessy).

## Konwencje

- Locatory a11y-first: `getByRole`, `getByLabel`, `getByText(..., { exact: true })`. Nie używaj `page.locator('div')`, selektorów CSS ani `.last()` do szukania elementów.
- Region strony nazwany: nagłówek przez `page.getByRole('banner')` (np. `Header.banner`), nie `page.locator('header')`.
- Powtarzające się elementy opakowuj w widget/page object (np. [header.ts](../../tests/e2e/pages/header.ts), [product-card.ts](../../tests/e2e/pages/product-card.ts), [login-page.ts](../../tests/e2e/pages/login-page.ts)). Obiekt przyjmuje `page` w konstruktorze i udostępnia metody akcji oraz `expect*`.
- Asercje w page object używają `expect` z `playwright/test`; spec nie powinien zawierać surowych selektorów, gdy istnieje obiekt.
- Specy importują `test` i `expect` z `./fixtures`, a nie z `playwright/test`, żeby dostać fixtures.
- Fixtures: `header` i `loginPage` są dostarczane przez `test.extend`. Fixture `page` czyści `shopeasy-guest-cart` z localStorage po wejściu na `/`, więc każdy test startuje z pustym koszykiem gościa.
- Karta produktu nie ma roli listy ani artykułu: lokalizuj ją przez nagłówek produktu (`div.group` z `h3`). Jeśli dodasz `<article>` do `ProductCard.tsx`, zmień lokalizator na `getByRole('article')`.
- Nazwy plików: `*.spec.ts` w `tests/e2e/`; page objects w `tests/e2e/pages/` w kebab-case.
- Dane testowe: użytkownik `test@shopeasy.pl` / `Test1234!` (konto aktywne, `emailVerified: true`), źródło: [seed.ts](../../prisma/seed.ts) (blok „Testowy użytkownik”, ok. linia 215). Seed uruchamiasz `npm run seed` (skrypt `tsx prisma/seed.ts`, [package.json](../../package.json)). Seed czyści tabelę `user` i ponownie tworzy użytkowników.
- Schemat bazy: [schema.prisma](../../prisma/schema.prisma) (SQLite).
- Reset stanu: strona [app/workshop/reset](../../app/workshop/reset/page.tsx) wywołuje `/api/workshop/browser-reset` i czyści `shopeasy-guest-cart`. Fixture `page` robi tylko czyszczenie localStorage; pełny reset bazy wymaga seeda.
- TODO: reset bazy przed całym runem (kiedy potrzebny), testy koszyka (`CartPage`) poza tym flow.
