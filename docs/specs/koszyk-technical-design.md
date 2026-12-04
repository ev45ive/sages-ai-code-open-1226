# Koszyk: realizacja techniczna

Status: szkic. Opisuje obecną realizację oraz zmiany wymagane przez uzgodnione zasady ze [specyfikacji](koszyk-specyfikacja.md). Stan realizacji kryteriów i dowody: [koszyk-status-ac.md](koszyk-status-ac.md).  
Źródła: przegląd kodu z 2026-12-04; ręczne testy z 2026-12-03; decyzje produktowe z 2026-12-04, w tym Q8–Q10 ([pytania](koszyk-otwarte-pytania.md)).

Legenda: **Fakt** = potwierdzone w kodzie lub testach (źródło w nawiasie). **Wymaganie** = zasada z uzgodnionej specyfikacji. **Założenie** = niepotwierdzone. **Propozycja** = rozwiązanie do zatwierdzenia przez zespół.

## Miejsca przechowywania

| Stan | Mechanizm | Źródło |
|---|---|---|
| Gość | `localStorage`, klucz `shopeasy-guest-cart`, store zustand z `skipHydration` | [store/cart.ts](../../store/cart.ts) |
| Zalogowany | tabela `CartItem`, unikat `userId + productId`, kaskada przy usunięciu użytkownika | [prisma/schema.prisma](../../prisma/schema.prisma) |

Wybór źródła: `useCart` odczytuje `isLoggedIn` z `/api/auth/session` i zwraca `dbItems` albo `guestItems` ([hooks/useCart.ts](../../hooks/useCart.ts), linia 103).

Odczyt koszyka konta: `GET /api/cart` → `getDbCart` ([app/api/cart/route.ts](../../app/api/cart/route.ts), [lib/actions/cart.ts](../../lib/actions/cart.ts)).

**Wymaganie (zasada 3):** serwer musi znać koszyk gościa, aby egzekwować limit 5. Obecnie serwer nie ma takiej informacji (Fakt: koszyk gościa jest tylko w `localStorage`).

## Mutacje: stan obecny

### Gość (klient)

- `addItem` w store: przy istniejącym `productId` zwiększa ilość, inaczej dopisuje pozycję ([store/cart.ts](../../store/cart.ts), `addItem`).
- Limit 5 sprawdzany w `useCart.addItem` przed wywołaniem store, z hardkodowanym komunikatem ([hooks/useCart.ts](../../hooks/useCart.ts), linie 123–130).
- `updateQuantity` i `removeItem` działają bez walidacji limitu ilości ani stanu ([store/cart.ts](../../store/cart.ts)).
- Przy zwiększaniu istniejącej pozycji suma ilości nie jest ograniczana; `useCart.addItem` dostaje `product.stock`, ale go nie używa, a store nie przechowuje stanu magazynowego ([hooks/useCart.ts](../../hooks/useCart.ts), [store/cart.ts](../../store/cart.ts)).

### Zalogowany (serwer)

- `addToDbCart`: sprawdza sesję, istnienie produktu, `stock === 0` (KAT-05), istniejącą pozycję (zwiększa ilość) i limit `CART_LIMIT = 5` (BR-01) dla nowej pozycji ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 24–61).
- `addToDbCart` nie ogranicza ilości ani przy nowej, ani przy istniejącej pozycji (`existing.quantity + quantity`, linia 44).
- `updateDbCartQuantity`: `quantity <= 0` kończy się usunięciem; brak limitu 10 i brak sprawdzenia `stock` ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 72–84).
- `removeFromDbCart`, `clearDbCart`: usuwanie po `userId` ([lib/actions/cart.ts](../../lib/actions/cart.ts)).

### Łączenie (KOS-02): stan obecny

- `useCart` po zalogowaniu wywołuje `mergeGuestCart` z pozycjami z `localStorage`; po `success` czyści store gościa ([hooks/useCart.ts](../../hooks/useCart.ts), linie 81–100).
- `mergeGuestCart` ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 95–124):
  - istniejąca pozycja konta: `quantity = Math.max(konto, gość)` (linia 108);
  - ani limit 10 szt., ani stan magazynowy nie są sprawdzane, także dla produktu ze stanem 0;
  - nowa pozycja: przy `count >= CART_LIMIT` wykonuje `break` (linie 111–112), co przerywa całą pętlę, także dla późniejszych pozycji już obecnych na koncie, niezgodnie z zasadą 5 (B2);
  - tworzenie pozycji z `.catch(() => null)` (linia 118): błędy są połykane.

## Wymagane zmiany wynikające z zasad

| Zasada | Stan obecny | Wymagana zmiana |
|---|---|---|
| 1. Limit 5 różnych produktów (gość i konto) | konto: `CART_LIMIT` w serwerze; gość: tylko klient | gość: egzekwowany także na serwerze (zasada 3) |
| 2. Limit 10 szt. i stan magazynowy przy dodaniu i zmianie | UI: 10 i stan w karcie produktu, 10 w `CartItem`; serwer: tylko `stock === 0` przy dodaniu | walidacja ilości i `stock` w `updateDbCartQuantity` oraz przy zwiększaniu pozycji w `addToDbCart` |
| 3. Limit gościa także na serwerze | brak | mechanizm rozpoznawania koszyka gościa (zob. poniżej) |
| 4. Łączenie: większa z dwóch wartości, z zastrzeżeniem zasad 8 i 9 | `Math.max` bez dalszych ograniczeń | `Math.max` zostaje; wynik ograniczyć wg zasady 8, a stan 0 obsłużyć wg zasady 9 |
| 5. Pozycja ponad limit: pominięta, usunięta z koszyka gościa, bez komunikatu | `break` przerywa całą pętlę (B2); pominięte pozycje znikają bez komunikatu | zamiana `break` na pominięcie pojedynczej pozycji i kontynuację pętli (B2) |
| 6. Komunikat o limicie bez Premium | tekst zawiera „konto standardowe” i „Premium” w `cart.ts` i `useCart.ts` | zmiana treści w obu miejscach; najlepiej jedno źródło tekstu |
| 7. Dodanie ponad limit ilości: przycięcie bez komunikatu | brak przycięcia w `addToDbCart` i w store gościa | konto: w `addToDbCart` zapisać min(suma, 10, stan); gość: to samo ograniczenie w ścieżce dodawania (`useCart.addItem` ma `product.stock`); bez zwracania błędu |
| 8. Łączenie, ilość ponad limit: przycięcie bez komunikatu | brak przycięcia w `mergeGuestCart` | odczytać stan produktu i zapisać min(wynik, 10, stan), dla pozycji nowej i istniejącej |
| 9. Łączenie, stan 0: pozycja gościa pominięta, konto bez zmian, bez komunikatu | stan nie jest sprawdzany: pozycja nowa trafia na konto, istniejąca dostaje `Math.max` | przy stanie 0 pominąć pozycję (`continue`) przed utworzeniem lub aktualizacją; usunięcie z koszyka gościa zapewnia obecne czyszczenie store po `success` |

### Limity: gdzie są zdublowane (Fakt)

| Limit | Miejsca | Uwagi |
|---|---|---|
| 5 różnych produktów | `CART_LIMIT` w [lib/actions/cart.ts](../../lib/actions/cart.ts); literał `5` i tekst komunikatu w [hooks/useCart.ts](../../hooks/useCart.ts) | Dwa źródła prawdy |
| Komunikat o limicie | tekst w [lib/actions/cart.ts](../../lib/actions/cart.ts) i [hooks/useCart.ts](../../hooks/useCart.ts) | Treść zduplikowana, zawiera Premium |
| 10 szt. na pozycję | [components/products/AddToCartButton.tsx](../../components/products/AddToCartButton.tsx), linia 55 (`Math.min(10, stock)`); [components/cart/CartItem.tsx](../../components/cart/CartItem.tsx), linia 52 | Tylko UI; serwer i store nie walidują |
| Stan magazynowy | [components/products/AddToCartButton.tsx](../../components/products/AddToCartButton.tsx) (wybór ilości); [lib/actions/cart.ts](../../lib/actions/cart.ts) (tylko `stock === 0`) | Brak sprawdzenia przy zmianie ilości |

### Przypadki nierozstrzygnięte w specyfikacji

- Stan magazynowy spadł poniżej ilości już zapisanej w koszyku (także do 0), poza łączeniem.
- Reakcja serwera na zmianę ilości ponad limit (zasada 2): odrzucenie czy przycięcie. Zasada 7 dotyczy tylko dodawania.
- Źródło stanu magazynowego dla koszyka gościa na `/cart` (wybór techniczny): store go nie przechowuje.

## Identyfikacja koszyka gościa po stronie serwera (do ustalenia)

Wymaganie: zasada 3 (limit 5 egzekwowany na serwerze dla gościa). Decyzja o mechanizmie należy do zespołu.

Propozycje (nie decyzje):

1. **Identyfikator koszyka gościa w cookie** (losowy ID zapisany po stronie klienta i wysyłany do serwera), a serwer przechowuje koszyk gościa w tabeli powiązanej z tym ID. Wymaga nowej tabeli i czyszczenia starych wpisów.
2. **Limit gościa tylko w przeglądarce** z walidacją serwera przy łączeniu. Nie spełnia zasady 3 w pełni, bo serwer nie zna limitu przed zalogowaniem.

Konsekwencje wyboru (do rozważenia): prywatność danych gościa, czas życia koszyka gościa, migracja obecnych koszyków z `localStorage`.

## Analiza wad

| ID | Wada | Przyczyna | Kryterium |
|---|---|---|---|
| B1 | Pozycje gościa giną przy łączeniu mimo wolnego limitu | niepotwierdzona (zob. założenie) | K2 |
| B2 | Ilość przy łączeniu zależy od kolejności pozycji | `break` przerywa pętlę | K5 |

- Założenie: przyczyną B1 są nieaktualne `productId` po ponownym seedzie, a `.catch(() => null)` ukrywa błąd zapisu. Do sprawdzenia na czystej bazie z logami błędów.

## Propozycje zmian (do zatwierdzenia)

1. Jeden źródłowy plik dla limitów i treści komunikatu (np. `lib/constants/`), importowany po stronie serwera i klienta.
2. Jedna funkcja wyznaczająca maksimum pozycji, min(10, stan), używana w `addToDbCart`, `updateDbCartQuantity`, `mergeGuestCart`, ścieżce gościa i komponentach.
3. W `mergeGuestCart` zastąpić `break` pominięciem pojedynczej pozycji (`continue`), aby późniejsze pozycje konta nie były pomijane (B2).
4. Obsługa `.catch(() => null)` w `mergeGuestCart`: nie połykać błędu cicho, lecz zapisać go w logu serwera, a w odpowiedzi zwrócić liczbę pominiętych pozycji (bez komunikatu UI, zgodnie z zasadą 5).
5. Mechanizm koszyka gościa po stronie serwera (zob. sekcja wyżej).
