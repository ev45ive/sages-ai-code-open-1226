# Stan realizacji: koszyk

Specyfikacja: [koszyk-specyfikacja.md](koszyk-specyfikacja.md)  
Ostatnia aktualizacja: 2026-12-04

## Status kryteriów

Legenda: ✅ spełnione · ❌ niespełnione · ⬜ nie sprawdzono

| ID | Temat (skrót) | Status | Metoda i data | Dowód / uwagi |
|---|---|---|---|---|
| K1 | limit 5 u gościa i komunikat | ❌ | test ręczny 2026-12-03, przegląd kodu 2026-12-04 | limit działa (szósty produkt odrzucony z komunikatem); treść komunikatu niezgodna z zasadą 6 (wzmianka o koncie standardowym i Premium) |
| K2 | przeniesienie koszyka gościa na konto | ⬜ | — | treść zmieniona 2026-12-04; poprzednio niespełnione (test ręczny 2026-12-03): przy pierwszym łączeniu zniknęły Donica ×2 i Zestaw noży ×1 mimo wolnego limitu; nie powtórzono |
| K3 | zapis zmiany ilości po zalogowaniu | ✅ | test ręczny 2026-12-03 | zmienione ilości dwóch pozycji, zgodne w interfejsie i odpowiedzi API |
| K4 | wylogowanie a koszyk gościa | ✅ | test ręczny 2026-12-03 | po wylogowaniu koszyk gościa pusty |
| K5 | ten sam produkt przy łączeniu | ✅ | test automatyczny 2026-12-04 | większa z dwóch wartości, przycięta do min(10, stan); przy stanie 0 konto bez zmian ([merge-guest-cart.test.ts](../../tests/integration/merge-guest-cart.test.ts)) |
| K6 | pozycja ponad limit przy łączeniu | ✅ | test ręczny 2026-12-03 | Ekspres pominięty, usunięty z koszyka gościa, bez komunikatu |
| K7 | dodanie produktu przez gościa | ✅ | test ręczny 2026-12-03 | dodany produkt widoczny na `/cart` |
| K8 | limit 10 szt. i stan przy zmianie ilości | ❌ | przegląd kodu 2026-12-04 | brak kontroli stanu magazynowego w koszyku i brak obu kontroli na serwerze |
| K9 | limit gościa na serwerze | ❌ | przegląd kodu 2026-12-04 | limit działa tylko w przeglądarce |
| K10 | limit 5 na koncie i komunikat | ⬜ | — | — |
| K11 | produkt niedostępny | ⬜ | — | — |
| K12 | usunięcie pozycji | ⬜ | — | — |
| K13 | wybór ilości w karcie produktu | ⬜ | — | — |
| K14 | dodanie ponad limit ilości | ⬜ | — | — |
| K15 | suma koszyka | ⬜ | — | — |
| K16 | przycięcie ilości przy łączeniu | ✅ | test automatyczny i przegląd kodu 2026-12-04 | pozycja nowa i istniejąca przycinana (test integracyjny); brak komunikatu wg przeglądu [useCart.ts](../../hooks/useCart.ts) |
| K17 | produkt niedostępny przy łączeniu | ✅ | test automatyczny i przegląd kodu 2026-12-04 | konto bez zmian (test integracyjny); usunięcie z koszyka gościa i brak komunikatu wg przeglądu `useCart.ts`, nie sprawdzone w przeglądarce |

## Obserwacje i warunki sprawdzenia

- Testy ręczne z 2026-12-03 nie startowały z czystego stanu: koszyk gościa zawierał już Donicę ×2 i Zestaw noży ×1 nieznanego pochodzenia.
- Obserwacja niepotwierdzona: po zalogowaniu `/cart` przez około 1,5 s pokazywał pusty koszyk, zanim wczytał pozycje (jeden pomiar).
- Obserwacja spoza kryteriów: zalogowany użytkownik na stronie głównej nadal widzi przycisk „Zarejestruj się”.
- 2026-12-04 uruchomiono testy integracyjne łączenia (`npm test`) i E2E `guest-cart-login`. Istniejący [guest-cart-login.spec.ts](../../tests/e2e/guest-cart-login.spec.ts) sprawdza tylko obecność produktu po zalogowaniu.
