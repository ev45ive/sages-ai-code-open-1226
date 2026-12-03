# Checklista: README.md

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `README.md`
- **Szablon:** [templates/readme.md](../templates/readme.md)

## Triggery

- Zmiana `dependencies`/`devDependencies` w `package.json` (stack i wersje).
- Zmiana sekcji `scripts` (komendy w „Szybki start” i „Skrypty”).
- Dodanie, usunięcie lub przeniesienie katalogu na poziomie `app/`, `lib/`, `prisma/`.
- Nowy typ dokumentu w `docs/` (sekcja „Dokumentacja”).

## Procedura

1. Odczytaj `package.json`: nazwa, skrypty, zależności, pola `engines`.
2. Odczytaj `.nvmrc` lub `engines`, jeśli istnieją, i ustal wymagania.
3. Wylistuj katalogi najwyższego poziomu i odczytaj ich rolę (krótki opis z komentarzy w `README` lub z nazw).
4. Porównaj sekcje szablonu z obecnym `README.md`. Zachowaj sekcje, których kod nie zmienia.
5. Uzupełnij tabelę stacku wersjami z `package.json` (bez wersji z `^`, jeśli to możliwe, wpisz wersję z `node_modules` lub lockfile).
6. Uzupełnij tabelę skryptów. Każdy skrypt z `package.json` ma wpis, a usunięte skrypty znikają z tabeli.
7. Sprawdź linki do `docs/` i `.env.example`.
8. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Nazwa, stack, skrypty | `package.json` | `scripts`: `dev`, `build`, `seed`, `workshop:setup`, `typecheck` |
| Wymagania Node | `package.json` (`engines`), `.nvmrc` | brak pola `engines` w obecnym pliku |
| Struktura | listing katalogów | `app/`, `components/`, `lib/`, `prisma/`, `scripts/` |
| Opis projektu | istniejący `README.md` | zachować, jeśli kod nie zmienia celu |

## Pytania

- Jaki jest cel aplikacji w jednym zdaniu? (wymagane, gdy brak opisu w `README.md`)
- Dla kogo jest aplikacja? (opcjonalne)
- Czy istnieje konwencja wersji Node? (opcjonalne)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `npm run build` | po zmianie skryptów lub stacku | potwierdza, że podane komendy działają |
| `npm run lint` | po zmianie sekcji „Dalsze kroki” | potwierdza, że lint jest poprawną komendą |

## Checklista

- [ ] Każdy skrypt z `package.json` jest w tabeli „Skrypty”, a usunięte nie są.
- [ ] Wersje w tabeli stacku zgadzają się z `package.json`.
- [ ] Komendy „Szybki start” są kolejne i kompletne (od instalacji do uruchomienia).
- [ ] Linki do `docs/` i `.env.example` działają.
- [ ] Brak sekretów i wartości z `.env`.
- [ ] Brak `TODO` bez uzasadnienia (dozwolone tylko tam, gdzie fakt nie jest znany).
