# Dziennik implementacji: testy integracyjne (instalacja i konfiguracja)

Specyfikacja: brak (zmiana techniczna bez zmiany zachowania)  
Projekt i plan: brak  
Tryb: plaster (domyślny)

Sposób uruchamiania i ograniczenia: [commands.md](../../.claude/instructions/commands.md).

## Wynik bazowy

| Komenda | Wynik przed zmianami | Data |
|---|---|---|
| `npm run typecheck` | przechodzi | 2026-12-04 |
| `npm run lint` | nie przechodzi: 4 błędy `react-hooks/rules-of-hooks` w `tests/e2e/fixtures.ts`, 2 ostrzeżenia w `.claude/skills/scenario-test-run/references/tracker.js` | 2026-12-04 |

## Plastry

Legenda: ✅ zamknięty

| # | ID | Warstwa | Przykład: warunki → wynik | Pliki | Stan |
|---|---|---|---|---|---|
| 1 | — | infrastruktura | `npm test` → test dymny przechodzi na pustej, tymczasowej bazie SQLite | `package.json`, `package-lock.json`, `vitest.config.mts`, `tests/integration/` | ✅ |

## Przebieg

### Plaster 1: runner i testowa baza

- Instalacja Vitest zaakceptowana przez użytkownika (2026-12-04).
- `npm install -D vitest` → nie powiodło się (`ERESOLVE`): `vitest@5.1.2` wymaga `@types/node` `^22.0.0 || >=24.0.0`, a projekt ma `^20`.
- Decyzja użytkownika: najnowsze zgodne wersje, bez obejść.
- `npm install -D vitest@^4.1` → 4.1.12; `@types/node` bez zmian (20.19.43). Node lokalnie: v24.15.0.
- Test: `tests/integration/database.test.ts`, „uses an empty temporary database” (RED nie dotyczy: infrastruktura).
- `npm test` ze ścieżki `c:\…` → nie przechodzi: `Vitest failed to find the current suite`.
- `npm test` ze ścieżki `C:\…` → przechodzi (1/1). Przyczyna (wniosek z porównania obu przebiegów): wielkość litery dysku w katalogu roboczym.
- Decyzja użytkownika: uruchamiać ze ścieżki z wielką literą dysku i opisać to w instrukcji; bez zmian w konfiguracji.
- REFACTOR: brak.
- Bramka: lint bez nowych błędów względem bazy, typecheck przechodzi; zaakceptowane przez użytkownika.

## Blokady i sugestie poza zakresem

- Błędy lint w `tests/e2e/fixtures.ts` istniały przed zmianą; punkt „lint bez błędów” z definition-of-done nie jest spełniony.
- `npm audit` zgłasza 8 podatności (m.in. `next`, krytyczna); nie porównano ze stanem sprzed instalacji.
