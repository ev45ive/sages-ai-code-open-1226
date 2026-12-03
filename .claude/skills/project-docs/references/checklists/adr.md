# Checklista: docs/adr/ (decyzje + indeks)

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżki:** `docs/adr/NNNN-<slug>.md` (pliki decyzji), `docs/adr/README.md` (indeks)
- **Szablony:** [templates/adr.md](../templates/adr.md), [templates/adr-index.md](../templates/adr-index.md)

## Triggery

- Wybór lub zmiana biblioteki/frameworka (`package.json`, nowe zależności o znaczeniu architektonicznym).
- Zmiana bazy, ORM lub dostawcy hostingu (`prisma/`, `.env.example`).
- Nowy wzorzec w kodzie (np. sposób autoryzacji, obsługa błędów, cache).
- Zmiana wcześniej zaakceptowanej decyzji (nowy ADR zastępuje stary).

## Procedura

1. Ustal kolejny numer: najwyższy `NNNN` w `docs/adr/` + 1. Brak katalogu = numer `0001`.
2. Ustal slug z tytułu (małe litery, myślniki), np. `0003-autoryzacja-sesja-cookie.md`.
3. Zapytaj o kontekst, opcje i decyzję (sekcja „Pytania”). Nie wymyślaj uzasadnień.
4. Wypełnij szablon `adr.md`. Status: `proposed`, chyba że użytkownik potwierdzi `accepted`.
5. Jeśli nowy ADR zastępuje stary: w starym pliku zmień status na `superseded by NNNN`, a w indeksie zaktualizuj jego wiersz.
6. Zaktualizuj `docs/adr/README.md` wg szablonu `adr-index.md`:
   - jeśli indeks nie istnieje, utwórz go z nagłówkiem i tabelą,
   - dopisz wiersz nowej decyzji (numer, tytuł, status, data, link),
   - wiersze posortuj rosnąco po numerze.
7. Przejdź checklistę i zaproponuj diff obu plików.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Istniejące decyzje | `docs/adr/` | na razie brak katalogu, zacznij od `0001` |
| Zależności | `package.json` | `prisma`, `better-sqlite3`, `next`, `zod` |
| Konfiguracja bazy | `prisma/schema.prisma`, `.env.example` | SQLite przez adapter better-sqlite3 |
| Kontekst zmiany | `git log -- <ścieżka>`, PR | historia pliku dostarcza kontekstu |

## Pytania

- Jaki problem rozwiązuje decyzja? (wymagane)
- Jakie opcje były rozważane i dlaczego odrzucono pozostałe? (wymagane, minimum dwie)
- Jaki jest status: proponowana czy zaakceptowana? (wymagane)
- Czy decyzja zastępuje istniejącą? Jeśli tak, która? (wymagane)
- Co jest kosztem tej decyzji? (wymagane)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `git log --oneline -- <ścieżka>` | gdy brak kontekstu decyzji | pokazuje, kiedy i dlaczego wprowadzono zmianę (po zgodzie użytkownika) |

## Checklista

- [ ] Numer jest kolejny i nie powtarza istniejącego.
- [ ] Plik ma wszystkie sekcje szablonu, a brakujące są oznaczone `TODO`.
- [ ] Status jest jednym z: `proposed`, `accepted`, `superseded by NNNN`.
- [ ] Indeks `docs/adr/README.md` zawiera wiersz dla każdego pliku `NNNN-*.md`.
- [ ] Link w indeksie prowadzi do istniejącego pliku.
- [ ] Wiersze indeksu są posortowane po numerze.
- [ ] Zastąpiona decyzja ma zaktualizowany status w pliku i w indeksie.
