# Checklista: docs/api.md

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `docs/api.md`
- **Szablon:** [templates/api.md](../templates/api.md)

## Triggery

- Nowy lub zmieniony plik `route.ts` / `route.js` w `app/`.
- Nowa lub zmieniona server action (`actions.ts`, `"use server"`).
- Zmiana kształtu danych wejściowych (schemat walidacji, np. zod) lub odpowiedzi.
- Zmiana formatu błędów lub kodów HTTP.

## Procedura

1. Znajdź wszystkie route handlers (`app/**/route.ts`) i server actions (`"use server"`).
2. Dla każdego handlera odczytaj: metody HTTP, walidację wejścia (schemat), kody odpowiedzi, sprawdzenie sesji.
3. Ustal format błędów z kodu (np. wspólna funkcja błędu). Jeśli nie ma wspólnego formatu, zapisz to jako fakt, nie zakładaj.
4. Dla każdego endpointu wypełnij sekcję szablonu. Przykłady żądań i odpowiedzi wypisz z typów lub schematów, nie z wyobrażenia.
5. Usuń z dokumentu endpointy, których handler już nie istnieje.
6. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Route handlers | `app/**/route.ts` | grep `export async function (GET|POST|PUT|PATCH|DELETE)` |
| Server actions | pliki z `"use server"` | grep `"use server"` |
| Walidacja | schematy zod w `lib/` lub przy handlerze | `zod` w `package.json` |
| Błędy | wspólna funkcja błędu w `lib/` | grep `status:` w handlerach |
| Sesja i dostęp | middleware, helpery sesji | grep `cookies()` |

## Pytania

- Czy API jest publiczne, czy tylko dla frontendu? (wymagane)
- Czy są wersje API? (opcjonalne)
- Czy są endpointy z ograniczeniami (rate limit, role)? (opcjonalne)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `npm run typecheck` | po zmianie typów DTO | potwierdza spójność typów opisanych w dokumencie |
| `npm run build` | po zmianie route handlerów | potwierdza, że handlery się kompilują |

## Checklista

- [ ] Każdy opisany endpoint istnieje w kodzie, a każdy endpoint w kodzie jest opisany.
- [ ] Metody HTTP i ścieżki zgadzają się z nazwami katalogów i plików.
- [ ] Przykłady żądań i odpowiedzi odpowiadają schematom walidacji.
- [ ] Kody błędów są tymi, które zwraca kod.
- [ ] Opisana jest autoryzacja dla każdego endpointu chronionego.
- [ ] Brak tokenów i danych osobowych w przykładach.
