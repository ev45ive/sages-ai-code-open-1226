# Definition of Done

Przed zakończeniem zadania ze zmianą kodu:

1. `npm run lint` — bez błędów; uruchamiany ręcznie po zakończeniu zmian, przed testami.
2. `npm run typecheck` — bez błędów.
3. `npm run format:check` — bez błędów.
4. Test E2E (Playwright) zmienionego przepływu — gdy istnieją testy dla danego obszaru.
5. Dokumentacja zaktualizowana wg triggerów z [doc-catalog.md](../skills/project-docs/references/doc-catalog.md) (patrz [docs.md](docs.md)).
6. Gdy zmiana realizuje kryteria ze specyfikacji wskazanej przez użytkownika: zaktualizowany `<temat>-status-ac.md` (patrz [workflow.md](workflow.md)).
7. Raport: co zrobiono, co zweryfikowano (komenda + wynik), czego nie zweryfikowano.

Punkty 2–3 wymusza hook `Stop`, który też przypomina o dokumentacji. Komendy: [commands.md](commands.md).
