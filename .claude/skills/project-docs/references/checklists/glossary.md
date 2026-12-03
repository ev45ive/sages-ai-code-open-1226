# Checklista: docs/glossary.md

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `docs/glossary.md`
- **Szablon:** [templates/glossary.md](../templates/glossary.md)

## Triggery

- Nowy model lub pole w `prisma/schema.prisma` o znaczeniu domenowym.
- Nowa nazwa domenowa w UI (etykiety, komunikaty, nagłówki).
- Nowy moduł lub typ w `lib/` nazwany pojęciem z domeny.
- Rozbieżność nazwy: ten sam termin w kodzie i UI oznacza różne rzeczy.

## Procedura

1. Odczytaj modele w `prisma/schema.prisma` i wypisz nazwy oraz komentarze.
2. Odczytaj nazwy i etykiety w `app/` i `components/` (stałe tekstów, komunikaty, nagłówki).
3. Zestaw listę kandydatów pojęć: termin, gdzie występuje (kod, baza, UI).
4. Porównaj z obecnym `docs/glossary.md`: dodaj brakujące, usuń nieistniejące.
5. Dla każdego pojęcia bez jasnej definicji w kodzie zadaj pytanie (sekcja „Pytania”). Nie wymyślaj definicji.
6. Posortuj wpisy alfabetycznie i zaktualizuj tabelę „Nazwy techniczne a domenowe”, jeśli są rozbieżności.
7. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Modele domeny | `prisma/schema.prisma` | modele Prisma i komentarze |
| Nazwy w UI | `app/`, `components/` | etykiety, nagłówki, komunikaty |
| Typy i moduły | `lib/` | nazwy typów i serwisów |
| Dane przykładowe | `prisma/seed.ts` | wartości domenowe użyte w seedzie |

## Pytania

- Jak zdefiniowałbyś pojęcie w jednym zdaniu? (wymagane dla każdego nowego terminu bez komentarza w kodzie)
- Czy termin ma synonimy lub nazwy, których nie wolno używać? (opcjonalne)
- Czy termin w kodzie i w UI powinien być taki sam? (opcjonalne, gdy są rozbieżności)

## Komendy

Brak wymaganych komend.

## Checklista

- [ ] Każdy model Prisma o znaczeniu domenowym ma wpis.
- [ ] Każdy wpis ma definicję, miejsce w kodzie lub bazie i uwagi.
- [ ] Wpisy są posortowane alfabetycznie.
- [ ] Nie ma wpisów dla pojęć, których nie ma w kodzie.
- [ ] Rozbieżności kod ↔ UI są w tabeli „Nazwy techniczne a domenowe”.
