# Komendy, build, testy

Źródło: [package.json](../../package.json).

| Cel | Komenda |
|-----|---------|
| Przygotowanie środowiska i bazy (idempotentne) | `npm run workshop:setup` |
| Dev (domyślnie port 3000; `PORT` w `.env` lub `-- --port N` nadpisuje) | `npm run dev` |
| Build / start | `npm run build` / `npm run start` |
| Lint | `npm run lint` (poprawki: `npm run lint:fix`) |
| Format (Prettier) | `npm run format` / `npm run format:check` |
| Typy | `npm run typecheck` |
| Dane testowe | `npm run seed` |
| Testy integracyjne (Vitest) | `npm test` |

- Hooki ([.claude/settings.json](../settings.json), skrypty w [.claude/hooks/](../hooks)): działają tylko dla `ts`, `tsx`, `html`, `css`. Po edycji pliku: tylko Prettier. ESLint uruchom sam po zakończeniu zmian, przed testami (`npm run lint`). Na końcu pracy, gdy kod zmienił się od ostatniej udanej weryfikacji: typecheck, Prettier na zmienionych plikach i przypomnienie o dokumentacji (bez lintu).
- Komendy modyfikujące środowisko lub bazę (`install`, `seed`, `workshop:setup`, `prisma db push`) tylko za zgodą użytkownika.
- Testy integracyjne: Vitest ([vitest.config.mts](../../vitest.config.mts)), pliki `tests/integration/**/*.test.ts`. Każdy przebieg tworzy tymczasową bazę SQLite w katalogu systemowym (`prisma db push`) i usuwa ją po testach; `workshop.db` nie jest używana.
- Windows: uruchamiaj `npm test` ze ścieżki z **wielką literą dysku** (`C:\…`). Przy `c:\…` testy kończą się błędem `Vitest failed to find the current suite`. W takim terminalu najpierw `Set-Location -LiteralPath 'C:\<ścieżka projektu>'`.
- Testy E2E: Playwright ([playwright.config.ts](../../playwright.config.ts), `testDir: ./tests/e2e`). Testy w `tests/e2e/`; skrypt `test` ich nie obejmuje, uruchamiasz `npx playwright test [ścieżka]`.
