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

Legenda: ⬜ do zrobienia · 🔄 w trakcie · 👀 czeka na przegląd · ✅ zamknięty

| # | ID | Warstwa | Przykład: warunki → wynik | Pliki (przewidywane) | Stan |
|---|---|---|---|---|---|
| 1 | K2, K5, K6 | integracyjna, charakteryzujące (przechodzą przed zmianą); podstawione `getSessionUser` i `revalidatePath` | konto 4, gość 2 → 4; 5 pozycji na koncie i nowa u gościa → nie dodana; nowa pozycja przy wolnym limicie → przeniesiona z ilością | `tests/integration/merge-guest-cart.test.ts` | ✅ |
| 2 | K5 (B2) | integracyjna, RED → GREEN | konto: 5 pozycji, P1 ×2; gość: [nowa N, P1 ×4] → P1 ×4, N nie dodana (dziś P1 zostaje ×2) | test jak wyżej, `lib/actions/cart.ts` | ✅ |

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

## Kontynuacja: K16, K17 (domknięcie K5)

Decyzja użytkownika (2026-12-04): kontynuować plastrami 3–5, tryb zmieniony na `krok`. Wynik bazowy: jak w „Zamknięcie pilotażu”.

Legenda: ⬜ do zrobienia · 🔄 w trakcie · 👀 czeka na przegląd · ✅ zamknięty

| # | ID | Warstwa | Przykład: warunki → wynik | Pliki (przewidywane) | Stan |
|---|---|---|---|---|---|
| 3 | K17, K5 | integracyjna, RED → GREEN | stan 0: konto ×2, gość ×4 → ×2; nowa pozycja gościa nie trafia na konto | `tests/integration/merge-guest-cart.test.ts`, `lib/actions/cart.ts` | ✅ |
| 4 | K16, K5 | integracyjna, RED → GREEN | pozycja konta ×2: stan 20, gość ×15 → ×10; stan 3, gość ×5 → ×3; stan 3, konto ×8, gość ×2 → ×3 | jak wyżej | ✅ |
| 5 | K16 | integracyjna, RED → GREEN | nowa pozycja: stan 20, gość ×15 → ×10; stan 3, gość ×5 → ×3 | jak wyżej | 👀 |

### Plaster 3: K17, K5

- Test: `tests/integration/merge-guest-cart.test.ts`: „K17, K5: leaves an account item unchanged when the product is out of stock”, „K17: skips a new out-of-stock guest item and merges the next one”.
- RED: `npm test` → 2 nie przechodzą, 6 przechodzi; otrzymano `out: 4` zamiast `out: 2` oraz dodatkową pozycję `out: 1`.
- `npm run lint` (przed testami) → te same 4 błędy i 2 ostrzeżenia co w bazie.
- Bramka RED: zaakceptowana przez użytkownika (2026-12-04).
- GREEN: w `mergeGuestCart` odczyt `stock` na początku pętli i `continue` przy 0; `npm test` → 8/8.
- Zmienione pliki: `lib/actions/cart.ts`, plik testu.
- `npm run lint` → bez nowych błędów względem bazy. `npm run typecheck` → przechodzi. Prettier → przechodzi.
- Na prośbę użytkownika: tymczasowe komentarze `TEMP` w `mergeGuestCart` (do usunięcia po wyjaśnieniu); po ich dodaniu `npm test` → 8/8, lint bez nowych błędów, typecheck i Prettier przechodzą.
- REFACTOR: brak.
- Bramka GREEN / REFACTOR: zaakceptowana przez użytkownika (2026-12-04); komentarze `TEMP` i pytanie z kodu usunięte.

### Plaster 4: K16, K5

- Test: `tests/integration/merge-guest-cart.test.ts`, „K16, K5: caps an account item …” (3 przypadki).
- RED: `npm test` → 3 nie przechodzą, 8 przechodzi; otrzymano `p1: 15` zamiast 10, `low: 5` i `low: 8` zamiast 3.
- `npm run lint` (przed testami) → bez nowych błędów względem bazy. `npm run typecheck` i Prettier → przechodzą.
- Bramka RED: zaakceptowana przez użytkownika (2026-12-04).
- GREEN: stała `MAX_ITEM_QUANTITY = 10`; istniejąca pozycja konta przycinana do min(10, stan); `npm test` → 11/11.
- Zmienione pliki: `lib/actions/cart.ts`, plik testu.
- `npm run lint` → bez nowych błędów względem bazy. `npm run typecheck` i Prettier → przechodzą.
- REFACTOR: brak.
- Bramka GREEN / REFACTOR: zaakceptowana przez użytkownika (2026-12-04).

### Plaster 5: K16

- Test: `tests/integration/merge-guest-cart.test.ts`, „K16: caps a new item …” (2 przypadki).
- RED: `npm test` → 2 nie przechodzą, 11 przechodzi; otrzymano `p1: 15` zamiast 10 i `low: 5` zamiast 3.
- `npm run lint` (przed testami) → bez nowych błędów względem bazy. `npm run typecheck` i Prettier → przechodzą.
- Bramka RED: użytkownik polecił dokończyć wycinek bez dalszych pytań i sprawdzić na końcu (2026-12-04).
- GREEN: nowa pozycja tworzona z min(ilość gościa, 10, stan); `npm test` → 13/13.
- Zmienione pliki: `lib/actions/cart.ts`, plik testu.
- REFACTOR: brak.
- `npm run lint` → te same 4 błędy i 2 ostrzeżenia co w bazie. `npm run typecheck` → przechodzi. `npm run format:check` → tylko `.claude/settings.local.json`.
- E2E nie uruchamiano.
- Etap 6: zaktualizowane [koszyk-status-ac.md](koszyk-status-ac.md) (K5, K16, K17) i [koszyk-technical-design.md](koszyk-technical-design.md).
- Bramka GREEN i etapu 6: czeka na przegląd użytkownika.

## Wnioski o skillu z pilotażu

- Bramka musi porównywać z wynikiem bazowym, gdy lint nie przechodzi przed zmianą.
- Tryb jest parametrem; domyślnie `plaster`.
- Pierwsze pytania bramki były za mało opisowe. Próbowano bloku w dzienniku i tymczasowych komentarzy w teście; ostateczna decyzja użytkownika (2026-12-04): dokładny opis decyzji w czacie i pytanie narzędziem pytań, w dzienniku najwyżej wstępny wpis kroku.
- Konfiguracja narzędzi ma osobny dziennik.
- Linter uruchamiany ręcznie przed testami, nie w hookach.
- Po RED i GREEN potrzebna opcja tymczasowych komentarzy w kodzie z odpowiedziami na pytania użytkownika; dopisana do skilla na jego prośbę (2026-12-04), co zmienia wcześniejszą decyzję o wyjaśnianiu tylko w czacie.

## Blokady i sugestie poza zakresem

- Błędy lint w `tests/e2e/fixtures.ts` istniały przed pilotażem; poza zakresem.
