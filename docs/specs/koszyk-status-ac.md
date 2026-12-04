# Stan realizacji: koszyk

Specyfikacja: [koszyk-specyfikacja.md](koszyk-specyfikacja.md)  
Ostatnia aktualizacja: 2026-12-04

## Status kryteriów

| ID | Temat (skrót) | Status | Metoda i data | Dowód / uwagi |
|---|---|---|---|---|
| K1 | limit 5 u gościa i komunikat | niespełnione | test ręczny 2026-12-03, przegląd kodu 2026-12-04 | limit działa (szósty produkt odrzucony z komunikatem); treść komunikatu niezgodna z zasadą 6 (wzmianka o koncie standardowym i Premium) |
| K2 | przeniesienie koszyka gościa na konto | nie sprawdzono | — | treść zmieniona 2026-12-04; poprzednio niespełnione (test ręczny 2026-12-03): przy pierwszym łączeniu zniknęły Donica ×2 i Zestaw noży ×1 mimo wolnego limitu; nie powtórzono |
| K3 | zapis zmiany ilości po zalogowaniu | spełnione | test ręczny 2026-12-03 | zmienione ilości dwóch pozycji, zgodne w interfejsie i odpowiedzi API |
| K4 | wylogowanie a koszyk gościa | spełnione | test ręczny 2026-12-03 | po wylogowaniu koszyk gościa pusty |
| K5 | ten sam produkt przy łączeniu | niespełnione | test automatyczny i przegląd kodu 2026-12-04 | większa z dwóch wartości wygrywa, także po pominiętej pozycji ([merge-guest-cart.test.ts](../../tests/integration/merge-guest-cart.test.ts)); brak ograniczeń z zasad 8 i 9 w `mergeGuestCart` |
| K6 | pozycja ponad limit przy łączeniu | spełnione | test ręczny 2026-12-03 | Ekspres pominięty, usunięty z koszyka gościa, bez komunikatu |
| K7 | dodanie produktu przez gościa | spełnione | test ręczny 2026-12-03 | dodany produkt widoczny na `/cart` |
| K8 | limit 10 szt. i stan przy zmianie ilości | niespełnione | przegląd kodu 2026-12-04 | brak kontroli stanu magazynowego w koszyku i brak obu kontroli na serwerze |
| K9 | limit gościa na serwerze | niespełnione | przegląd kodu 2026-12-04 | limit działa tylko w przeglądarce |
| K10 | limit 5 na koncie i komunikat | nie sprawdzono | — | — |
| K11 | produkt niedostępny | nie sprawdzono | — | — |
| K12 | usunięcie pozycji | nie sprawdzono | — | — |
| K13 | wybór ilości w karcie produktu | nie sprawdzono | — | — |
| K14 | dodanie ponad limit ilości | nie sprawdzono | — | — |
| K15 | suma koszyka | nie sprawdzono | — | — |
| K16 | przycięcie ilości przy łączeniu | nie sprawdzono | — | — |
| K17 | produkt niedostępny przy łączeniu | nie sprawdzono | — | — |

## Obserwacje i warunki sprawdzenia

- Testy ręczne z 2026-12-03 nie startowały z czystego stanu: koszyk gościa zawierał już Donicę ×2 i Zestaw noży ×1 nieznanego pochodzenia.
- Obserwacja niepotwierdzona: po zalogowaniu `/cart` przez około 1,5 s pokazywał pusty koszyk, zanim wczytał pozycje (jeden pomiar).
- Obserwacja spoza kryteriów: zalogowany użytkownik na stronie głównej nadal widzi przycisk „Zarejestruj się”.
- 2026-12-04 uruchomiono testy integracyjne łączenia (`npm test`) i E2E `guest-cart-login`. Istniejący [guest-cart-login.spec.ts](../../tests/e2e/guest-cart-login.spec.ts) sprawdza tylko obecność produktu po zalogowaniu.
