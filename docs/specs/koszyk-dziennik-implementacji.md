# Dziennik implementacji: koszyk (pilotaż, wada B2)

Specyfikacja: [koszyk-specyfikacja.md](koszyk-specyfikacja.md)  
Projekt i plan: [koszyk-technical-design.md](koszyk-technical-design.md) (B2, szkic); planu weryfikacji brak (ścieżka skrócona dla błędu)  
Tryb: plaster (domyślny)

Zakres: wyłącznie B2, czyli `break` w `mergeGuestCart` ([lib/actions/cart.ts](../../lib/actions/cart.ts), linia 112). Zasady 8 i 9 (K16, K17) są poza zakresem, więc pilotaż nie zamyka całej treści K5.

Runner testów i testową bazę przygotowano osobno: [testy-integracyjne-dziennik-implementacji.md](testy-integracyjne-dziennik-implementacji.md).

## Wynik bazowy

| Komenda | Wynik przed zmianami | Data |
|---|---|---|
| `npm test` (ze ścieżki `C:\…`) | przechodzi (1/1, test dymny bazy) | 2026-12-04 |
| `npm run typecheck` | przechodzi | 2026-12-04 |
| `npm run lint` | nie przechodzi: 4 błędy `react-hooks/rules-of-hooks` w `tests/e2e/fixtures.ts`, 2 ostrzeżenia w `.claude/skills/scenario-test-run/references/tracker.js` | 2026-12-04 |
| `npx playwright test tests/e2e/guest-cart-login.spec.ts` | przechodzi (1/1), uruchomiony za zgodą; pozostałych specy nie uruchamiano | 2026-12-04 |

## Plastry

| # | ID | Warstwa | Przykład: warunki → wynik | Pliki (przewidywane) | Stan |
|---|---|---|---|---|---|
| 1 | K2, K5, K6 | integracyjna, charakteryzujące (przechodzą przed zmianą); podstawione `getSessionUser` i `revalidatePath` | konto 4, gość 2 → 4; 5 pozycji na koncie i nowa u gościa → nie dodana; nowa pozycja przy wolnym limicie → przeniesiona z ilością | `tests/integration/merge-guest-cart.test.ts` | zamknięty |
| 2 | K5 (B2) | integracyjna, RED → GREEN | konto: 5 pozycji, P1 ×2; gość: [nowa N, P1 ×4] → P1 ×4, N nie dodana (dziś P1 zostaje ×2) | test jak wyżej, `lib/actions/cart.ts` | zamknięty |

## Przebieg

Lista plastrów zaakceptowana przez użytkownika (2026-12-04).

### Plaster 1: K2, K5, K6 (charakteryzujące)

- Test: `tests/integration/merge-guest-cart.test.ts`: „K5: keeps the larger quantity” (dwa warianty), „K2: moves a new guest item with its quantity when below the limit”, „K6: skips a new guest item above the limit without an error”.
- RED: nie dotyczy; testy opisują obecne zachowanie, które ma zostać bez zmian.
- `npm test` (ze ścieżki `C:\…`) → przechodzi, 5/5 (w tym test dymny bazy).
- Zmienione pliki: tylko nowy plik testu; kod aplikacji bez zmian.
- Nieobjęte: usunięcie pozycji z koszyka gościa po łączeniu (K6) dzieje się w `useCart`, poza tą warstwą; zasady 8 i 9.
- REFACTOR: brak.
- Bramka: typecheck przechodzi; lint bez nowych błędów względem bazy; zaakceptowane przez użytkownika.

### Plaster 2: K5 (B2)

- Test: `tests/integration/merge-guest-cart.test.ts`, „K5: updates an account item listed after a skipped one”.
- RED: `npm test` → 1 nie przechodzi, 5 przechodzi; oczekiwano `p1: 4`, otrzymano `p1: 2`.
- GREEN: w `mergeGuestCart` `break` → `continue`; `npm test` → 6/6.
- Zmienione pliki: `lib/actions/cart.ts` (jedna linia), plik testu.
- REFACTOR: brak.
- `npm run lint` (przed testami) → te same 4 błędy i 2 ostrzeżenia co w bazie. `npm run typecheck` → przechodzi. Prettier → przechodzi.
- `npx playwright test tests/e2e/guest-cart-login.spec.ts` → przechodzi (1/1).
- Decyzje użytkownika w trakcie: ESLint usunięty z hooków `PostToolUse` i `Stop`; uruchamiany ręcznie przed testami.
- Bramka: wyjaśnienie w tymczasowych komentarzach testu (usunięte po odpowiedzi); zaakceptowane przez użytkownika, z aktualizacją dokumentów (2026-12-04).
- Etap 6: zaktualizowane [koszyk-status-ac.md](koszyk-status-ac.md) (K5) i [koszyk-technical-design.md](koszyk-technical-design.md) (B2).

### Zamknięcie pilotażu (2026-12-04)

- Decyzje użytkownika: zakończyć na B2, bez K16 i K17; dwa commity bezpośrednio na `main`, bez pusha.
- `npm test` → 6/6. `npm run typecheck` → przechodzi. `npm run lint` → te same 4 błędy i 2 ostrzeżenia co w bazie.
- `npm run format:check` → jedno ostrzeżenie: `.claude/settings.local.json` (plik lokalny, poza zakresem). Prettier na zmienionych plikach kodu → przechodzi.
- Definition of done: punkty „lint bez błędów” i „format:check bez błędów” nie są spełnione z powodów jak wyżej.
- Nie wykonano: etapu 7 (pełny zestaw Playwright).

## Wnioski o skillu z pilotażu

- Bramka musi porównywać z wynikiem bazowym, gdy lint nie przechodzi przed zmianą.
- Tryb jest parametrem; domyślnie `plaster`.
- Pierwsze pytania bramki były za mało opisowe. Próbowano bloku w dzienniku i tymczasowych komentarzy w teście; ostateczna decyzja użytkownika (2026-12-04): dokładny opis decyzji w czacie i pytanie narzędziem pytań, w dzienniku najwyżej wstępny wpis kroku.
- Konfiguracja narzędzi ma osobny dziennik.
- Linter uruchamiany ręcznie przed testami, nie w hookach.

## Blokady i sugestie poza zakresem

- Błędy lint w `tests/e2e/fixtures.ts` istniały przed pilotażem; poza zakresem.
