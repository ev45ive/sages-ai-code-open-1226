# Komendy, build, testy

Źródło: [package.json](../../package.json).

| Cel | Komenda |
|-----|---------|
| Przygotowanie środowiska i bazy (idempotentne) | `npm run workshop:setup` |
| Dev (domyślnie port 3000, `-- --port N` nadpisuje) | `npm run dev` |
| Build / start | `npm run build` / `npm run start` |
| Lint | `npm run lint` (poprawki: `npm run lint:fix`) |
| Format (Prettier) | `npm run format` / `npm run format:check` |
| Typy | `npm run typecheck` |
| Dane testowe | `npm run seed` |

- Hooki ([.claude/settings.json](../settings.json), skrypty w [.claude/hooks/](../hooks)): działają tylko dla `ts`, `tsx`, `html`, `css`. Po edycji pliku: Prettier (i ESLint dla `ts`/`tsx`). Na końcu pracy, gdy kod zmienił się od ostatniej udanej weryfikacji: lint, typecheck, Prettier na zmienionych plikach i przypomnienie o dokumentacji.
- Komendy modyfikujące środowisko lub bazę (`install`, `seed`, `workshop:setup`, `prisma db push`) tylko za zgodą użytkownika.
- Testy E2E: Playwright ([playwright.config.ts](../../playwright.config.ts), `testDir: ./tests/e2e`). Testy w `tests/e2e/`; brak skryptu `test` w `package.json`, uruchamiasz `npx playwright test [ścieżka]`.
