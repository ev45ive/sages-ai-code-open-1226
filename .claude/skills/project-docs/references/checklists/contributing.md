# Checklista: CONTRIBUTING.md

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `CONTRIBUTING.md`
- **Szablon:** [templates/contributing.md](../templates/contributing.md)

## Triggery

- Zmiana skryptów `lint`, `typecheck`, `build` w `package.json`.
- Zmiana konfiguracji ESLint lub TypeScript (`eslint.config.*`, `tsconfig.json`).
- Dodanie lub zmiana pipeline CI (`.github/workflows/`).
- Zmiana konwencji gałęzi lub commitów (wykryte w historii lub w istniejącym dokumencie).

## Procedura

1. Odczytaj `package.json` → `scripts` i ustal komendy przed PR.
2. Odczytaj `eslint.config.*` i `tsconfig.json`, żeby potwierdzić, co sprawdzają.
3. Sprawdź `.github/workflows/` (jeśli istnieje) i wypisz kroki, które CI uruchamia.
4. Sprawdź historię commitów (`git log --oneline -n 30`), żeby ustalić konwencję commitów. Nie wymyślaj konwencji.
5. Odczytaj `CODEOWNERS` lub ustawienia gałęzi, jeśli istnieją. Brak = pytanie do użytkownika.
6. Wypełnij szablon. Sekcja „Przed PR” zawiera wyłącznie komendy z `package.json` lub CI.
7. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Komendy jakości | `package.json` → `scripts` | `lint: eslint`, `typecheck: tsc --noEmit`, `build: next build` |
| Lint | `eslint.config.*` | konfiguracja ESLint 9 z `eslint-config-next` |
| Typy | `tsconfig.json` | `tsc --noEmit` |
| CI | `.github/workflows/*.yml` | sprawdzić, czy istnieją |
| Konwencja commitów | `git log --oneline -n 30` | ustalić z historii |
| Zasady przeglądu | `CODEOWNERS`, `.github/` | sprawdzić, nie zakładać |

## Pytania

- Ile approve jest wymaganych do merge? (wymagane, jeśli brak w repo)
- Czy obowiązuje konwencja commitów (np. Conventional Commits)? (wymagane, jeśli historia nie jest jednoznaczna)
- Czy testy są uruchamiane przed PR? Jaką komendą? (wymagane, jeśli brak skryptu testów)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `npm run lint` | po zmianie sekcji „Przed PR” | potwierdza, że komenda działa |
| `npm run typecheck` | po zmianie sekcji „Przed PR” | potwierdza, że komenda działa |

## Checklista

- [ ] Każda komenda w „Przed PR” istnieje w `package.json` lub CI.
- [ ] Konwencja commitów jest zgodna z historią albo potwierdzona przez użytkownika.
- [ ] Wymagania dokumentacji w PR odpowiadają obecnym dokumentom w `docs/`.
- [ ] Linki do `.env.example` i `docs/adr/` działają.
- [ ] Brak `TODO` bez pytania do użytkownika.
