# Handoff: łączenie koszyków gościa i konta testowego

- Data: 2026-12-03
- Scenariusz / usecase: własny (od użytkownika): jako wylogowany dodaj 6 produktów do koszyka, zaloguj się kontem testowym i sprawdź ilość, zmień ilość, wyloguj, dodaj, zaloguj i sprawdź łączenie koszyków
- Poprzedni handoff: brak
- Tryb: auto

## Rola i dane
- Rola: gość → użytkownik → gość → użytkownik
- Dane testowe: konto testowe z `prisma/seed.ts`; produkty z listy `/products`
- Założenie: „6 produktów” = 6 różnych produktów.
- Stan początkowy: koszyk gościa **nie był pusty** (Donica ×2, Zestaw noży ×1, pochodzenie nieznane). Nie czyszczono go, liczy się do 6 produktów.

## Warunki akceptacji
Źródło: `lib/actions/cart.ts` (BR-01, KOS-02), `hooks/useCart.ts`.

- [x] AK1: gość może mieć max 5 różnych produktów; 6. jest odrzucony z komunikatem po polsku (BR-01)
- [ ] AK2: po zalogowaniu koszyk gościa trafia do koszyka konta z tymi samymi ilościami (KOS-02): **niespełnione** (B1)
- [x] AK3: zmiana ilości po zalogowaniu zapisuje się
- [x] AK4: po wylogowaniu koszyk konta nie przechodzi do koszyka gościa
- [ ] AK5: przy łączeniu ten sam produkt ma ilość = max(konto, gość): **niespełnione** (B2)
- [ ] AK6: przy łączeniu limit 5 jest zachowany (tak), a użytkownik dowiaduje się o pominiętych pozycjach (nie, B3). Druga część to oczekiwanie testera.

## Plan kroków
| Nr | Krok | Aktor (agent/user) | Status |
|----|------|--------------------|--------|
| 1 | Stan początkowy gościa | agent | done |
| 2 | Gość: 6 różnych produktów | agent | done |
| 3 | Logowanie, pozycje i ilości | agent | done |
| 4 | Zmiana ilości | agent | done |
| 5 | Wylogowanie, dodanie jako gość | agent | done |
| 6 | Logowanie, łączenie koszyków | agent | done |

## Log
- [przygotowanie] App na `localhost:3000` odpowiada (HTTP 200). Tracker: installId `62bde74b2b1da2ee`, jeden segment `cc029500e0927393` (bez przeładowań), wszystkie kliknięcia z aktorem `agent`.
- [krok 1] Gość. Koszyk w `localStorage` (`shopeasy-guest-cart`): Donica ×2, Zestaw noży ×1.
- [krok 2] Dodano T-shirt, Świecę, Spodnie. Słuchawki (6.) odrzucone z komunikatem o limicie 5 pod kartą produktu. `/cart`: 6 szt., 529,94 zł (suma poprawna).
- [krok 3] Zalogowano. Koszyk konta: T-shirt ×1, Świeca ×1, Spodnie ×1 (3 szt., 179,97 zł). Brak Donicy ×2 i Zestawu noży ×1. Koszyk gościa wyczyszczony. Brak komunikatu.
- [krok 4] T-shirt → 3, Świeca → 2. API i UI zgodne: 6 szt., 319,94 zł.
- [krok 5] Wylogowanie przekierowuje na `/login` (strona bez nawigacji). Koszyk gościa pusty. Przejście na `/products` przez `window.next.router.push` (żeby nie zgubić trackera). Dodano w kolejności: T-shirt ×1, Donica ×1, Zestaw noży ×1, Ekspres ×1, Świeca ×4.
- [krok 6] Koszyk konta: T-shirt ×3, Świeca **×2**, Spodnie ×1, Donica ×1, Zestaw noży ×1 (8 szt., 609,92 zł). Ekspres pominięty. Koszyk gościa wyczyszczony. Brak komunikatu. Brak błędów w konsoli (śledzenie od kroku 3).

## Otwarte pytania
- Skąd stare pozycje w koszyku gościa na starcie (wcześniejsza sesja w tej przeglądarce)?
- Czy ilość przy łączeniu ma być `max`, czy suma? Kod: `max`.
- Co ma się dziać z pozycjami ponad limit: zostać w koszyku gościa, czy komunikat?

## Błędy
- **B1 (krok 3): utrata pozycji przy pierwszym łączeniu.** Donica ×2 i Zestaw noży ×1 zniknęły mimo limitu niewyczerpanego. Te same produkty dodane od nowa (krok 5) połączyły się poprawnie. Założenie: stare pozycje miały nieaktualne `productId` (np. po ponownym seedzie), a `create(...).catch(() => null)` w `mergeGuestCart` ukrył błąd. Niezweryfikowane. Faktem z kodu jest, że `hooks/useCart.ts` czyści koszyk gościa po `success`.
- **B2 (krok 6): ilość nie łączy się po przekroczeniu limitu.** Świeca: konto ×2, gość ×4, wynik ×2. Przyczyna z kodu: `break` w `lib/actions/cart.ts:112` przerywa pętlę na Ekspresie, więc dalsze pozycje, także już obecne na koncie, nie są przetwarzane. Wynik zależy od kolejności dodawania.
- **B3 (krok 6): cicha utrata pozycji ponad limit.** Ekspres odrzucony bez komunikatu i usunięty z koszyka gościa.

- **Korekta do B1 (po teście):** hipoteza o nieaktualnych `productId` po ponownym seedzie jest słaba, bo `prisma/seed.ts` nadaje stałe identyfikatory `product-<slug>`. Możliwe byłyby tylko pozycje zapisane przy innym schemacie identyfikatorów (Założenie, niesprawdzone). Przyczyna B1 pozostaje nieznana.

## Obserwacje poboczne
- Link „Koszyk” w nagłówku nie pokazuje licznika.
- Zalogowany użytkownik na stronie głównej nadal widzi przycisk „Zarejestruj się”.
- Komunikat o limicie mówi o „koncie standardowym” także gościowi.

## Podsumowanie
- AK1: spełnione
- AK2: niespełnione (B1; przyczyna niepotwierdzona)
- AK3: spełnione
- AK4: spełnione
- AK5: niespełnione (B2)
- AK6: limit spełniony, informacja o pominięciu niespełniona (B3)
- Stan po teście: konto testowe ma w koszyku 5 pozycji (8 szt.), sesja zalogowana, koszyk gościa pusty.
