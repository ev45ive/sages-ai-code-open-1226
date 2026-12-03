# Komendy, build, testy

Źródło: [package.json](../../package.json).

| Cel | Komenda |
|-----|---------|
| Przygotowanie środowiska i bazy (idempotentne) | `npm run workshop:setup` |
| Dev (domyślnie port 3100, `-- --port N` nadpisuje) | `npm run dev` |
| Build / start | `npm run build` / `npm run start` |
| Lint | `npm run lint` (poprawki: `npm run lint:fix`) |
| Format (Prettier) | `npm run format` / `npm run format:check` |
| Typy | `npm run typecheck` |
| Dane testowe | `npm run seed` |

- Hooki ([.claude/settings.json](../settings.json), skrypty w [.claude/hooks/](../hooks)): po edycji pliku Prettier i ESLint, na końcu pracy lint, typecheck, format:check i przypomnienie o dokumentacji.
- Komendy modyfikujące środowisko lub bazę (`install`, `seed`, `workshop:setup`, `prisma db push`) tylko za zgodą użytkownika.
- Testy E2E: Playwright ([playwright.config.ts](../../playwright.config.ts), `testDir: ./tests/e2e`). Fakt: katalog `tests/` obecnie nie istnieje; brak skryptu `test` w `package.json`.
