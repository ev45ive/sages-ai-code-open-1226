# Katalog dokumentów

Źródło prawdy o dokumentach. Dodanie nowego typu = nowy wiersz w tabeli + `templates/<id>.md` + `checklists/<id>.md`. Procedura, pytania, źródła i komendy każdego typu są w jego checkliście, nie tutaj.

Kolumna **Triggery** opisuje, jaka zmiana w kodzie wymaga aktualizacji dokumentu. Skill dopasowuje do nich zmienione pliki (`git diff --name-only`).

| id | Ścieżka | Cel | Triggery (zmiana w kodzie) | Szablon | Checklista |
|----|---------|-----|----------------------------|---------|------------|
| `readme` | `README.md` | Wejście do projektu: cel, stack, start | zmiana `package.json` (skrypty, zależności), struktury katalogów, wymagań | [templates/readme.md](templates/readme.md) | [checklists/readme.md](checklists/readme.md) |
| `getting-started` | `docs/getting-started.md` | Lokalne uruchomienie krok po kroku | zmiana skryptów `dev`/`seed`/`workshop:setup`, schematu bazy, `.env.example` | [templates/getting-started.md](templates/getting-started.md) | [checklists/getting-started.md](checklists/getting-started.md) |
| `env` | `.env.example` | Zmienne konfiguracyjne z opisem | nowy odczyt `process.env.*` lub zmiana zmiennych w `.env.example` | [templates/env.md](templates/env.md) | [checklists/env.md](checklists/env.md) |
| `architecture` | `docs/architecture.md` | Struktura systemu, warstwy, przepływy | nowy moduł, katalog w `app/`, `lib/`, `prisma/`, integracja zewnętrzna | [templates/architecture.md](templates/architecture.md) | [checklists/architecture.md](checklists/architecture.md) |
| `api` | `docs/api.md` | Kontrakt API front–back | nowy/zmieniony route handler, server action, DTO lub format błędu | [templates/api.md](templates/api.md) | [checklists/api.md](checklists/api.md) |
| `adr` | `docs/adr/NNNN-<slug>.md` + `docs/adr/README.md` (indeks) | Decyzje architektoniczne i ich indeks | decyzja o bibliotece, bazie, wzorcu, autoryzacji, wdrożeniu | [templates/adr.md](templates/adr.md), [templates/adr-index.md](templates/adr-index.md) | [checklists/adr.md](checklists/adr.md) |
| `glossary` | `docs/glossary.md` | Słownik pojęć domenowych | nowy model w `prisma/schema.prisma`, nowa nazwa domenowa w UI lub kodzie | [templates/glossary.md](templates/glossary.md) | [checklists/glossary.md](checklists/glossary.md) |
| `contributing` | `CONTRIBUTING.md` | Jak wnosić zmiany: gałęzie, commity, testy, lint | zmiana skryptów `lint`/`typecheck`/`build`, konfiguracji ESLint/TS, CI | [templates/contributing.md](templates/contributing.md) | [checklists/contributing.md](checklists/contributing.md) |

## Reguły

- Ścieżki w kolumnie „Ścieżka” są względem katalogu głównego repozytorium.
- Jeden wiersz = jeden typ dokumentu. Typ może mieć kilka plików (np. `adr`), ale wszystkie są opisane w tej samej checkliście.
- Dokument spoza katalogu nie jest tworzony przez skill, chyba że użytkownik dopisze wpis do katalogu.
