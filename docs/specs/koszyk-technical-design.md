# Koszyk: realizacja techniczna

Status: szkic. Opisuje obecną realizację oraz zmiany wymagane przez uzgodnione zasady ze [specyfikacji](koszyk-specyfikacja.md). Zmiany w kodzie jeszcze nie wykonano.  
Źródła: przegląd kodu z 2026-12-04; ręczne testy z 2026-12-03 (wyniki w sekcji „Znane wady”); decyzje produktowe z 2026-12-04 ([pytania](koszyk-otwarte-pytania.md)).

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

### Zalogowany (serwer)

- `addToDbCart`: sprawdza sesję, istnienie produktu, `stock === 0` (KAT-05), istniejącą pozycję (zwiększa ilość) i limit `CART_LIMIT = 5` (BR-01) dla nowej pozycji ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 24–61).
- `updateDbCartQuantity`: `quantity <= 0` kończy się usunięciem; brak limitu 10 i brak sprawdzenia `stock` ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 72–84).
- `removeFromDbCart`, `clearDbCart`: usuwanie po `userId` ([lib/actions/cart.ts](../../lib/actions/cart.ts)).

### Łączenie (KOS-02): stan obecny

- `useCart` po zalogowaniu wywołuje `mergeGuestCart` z pozycjami z `localStorage`; po `success` czyści store gościa ([hooks/useCart.ts](../../hooks/useCart.ts), linie 81–100).
- `mergeGuestCart` ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 95–124):
  - istniejąca pozycja konta: `quantity = Math.max(konto, gość)` (linia 108), zgodnie z zasadą 4;
  - nowa pozycja: przy `count >= CART_LIMIT` wykonuje `break` (linie 111–112), co przerywa całą pętlę, także dla późniejszych pozycji już obecnych na koncie, niezgodnie z zasadą 5 (B2);
  - tworzenie pozycji z `.catch(() => null)` (linia 118): błędy są połykane.

## Wymagane zmiany wynikające z zasad

| Zasada | Stan obecny | Wymagana zmiana |
|---|---|---|
| 1. Limit 5 różnych produktów (gość i konto) | konto: `CART_LIMIT` w serwerze; gość: tylko klient | gość: egzekwowany także na serwerze (zasada 3) |
| 2. Limit 10 szt. i stan magazynowy przy dodaniu i zmianie | UI: 10 i stan w karcie produktu, 10 w `CartItem`; serwer: tylko `stock === 0` przy dodaniu | walidacja ilości i `stock` w `updateDbCartQuantity` oraz przy zwiększaniu pozycji w `addToDbCart` |
| 3. Limit gościa także na serwerze | brak | mechanizm rozpoznawania koszyka gościa (zob. poniżej) |
| 4. Łączenie: większa z dwóch wartości | zgodne (`Math.max`) | brak zmiany logiki; zob. B2 |
| 5. Pozycja ponad limit: pominięta, usunięta z koszyka gościa, bez komunikatu | `break` przerywa całą pętlę (B2); pominięte pozycje znikają (B3) | zamiana `break` na pominięcie pojedynczej pozycji i kontynuację pętli (B2); zachowanie „bez komunikatu” zgodne z decyzją |
| 6. Komunikat o limicie bez Premium | tekst zawiera „konto standardowe” i „Premium” w `cart.ts` i `useCart.ts` | zmiana treści w obu miejscach; najlepiej jedno źródło tekstu |

### Limity: gdzie są zdublowane (Fakt)

| Limit | Miejsca | Uwagi |
|---|---|---|
| 5 różnych produktów | `CART_LIMIT` w [lib/actions/cart.ts](../../lib/actions/cart.ts); literał `5` i tekst komunikatu w [hooks/useCart.ts](../../hooks/useCart.ts) | Dwa źródła prawdy |
| Komunikat o limicie | tekst w [lib/actions/cart.ts](../../lib/actions/cart.ts) i [hooks/useCart.ts](../../hooks/useCart.ts) | Treść zduplikowana, zawiera Premium |
| 10 szt. na pozycję | [components/products/AddToCartButton.tsx](../../components/products/AddToCartButton.tsx), linia 55 (`Math.min(10, stock)`); [components/cart/CartItem.tsx](../../components/cart/CartItem.tsx), linia 52 | Tylko UI; serwer i store nie walidują |
| Stan magazynowy | [components/products/AddToCartButton.tsx](../../components/products/AddToCartButton.tsx) (wybór ilości); [lib/actions/cart.ts](../../lib/actions/cart.ts) (tylko `stock === 0`) | Brak sprawdzenia przy zmianie ilości |

## Identyfikacja koszyka gościa po stronie serwera (do ustalenia)

Wymaganie: zasada 3 (limit 5 egzekwowany na serwerze dla gościa). Decyzja o mechanizmie należy do zespołu.

Propozycje (nie decyzje):

1. **Identyfikator koszyka gościa w cookie** (losowy ID zapisany po stronie klienta i wysyłany do serwera), a serwer przechowuje koszyk gościa w tabeli powiązanej z tym ID. Wymaga nowej tabeli i czyszczenia starych wpisów.
2. **Limit gościa tylko w przeglądarce** z walidacją serwera przy łączeniu. Nie spełnia zasady 3 w pełni, bo serwer nie zna limitu przed zalogowaniem.

Konsekwencje wyboru (do rozważenia): prywatność danych gościa, czas życia koszyka gościa, migracja obecnych koszyków z `localStorage`.

## Znane wady (z testów ręcznych 2026-12-03)

| ID | Opis | Stan | Zgodność z zasadami |
|---|---|---|---|
| B1 | Przy pierwszym łączeniu zniknęły 2 pozycje gościa (Donica ×2, Zestaw noży ×1), mimo wolnego limitu | nie powtórzono testu | niezgodne z wymaganiem łączenia (K2) |
| B2 | Ilość przy łączeniu zależy od kolejności, bo `break` przerywa pętlę. Przykład: Świeca, konto ×2, gość ×4, wynik ×2 | potwierdzone ręcznie | niezgodne z zasadami 4 i 5 (K5) |
| B3 | Pozycja ponad limit znika bez komunikatu (Ekspres) | potwierdzone ręcznie | **zgodne z zasadą 5** (decyzja Q3); nie jest już błędem |

- Założenie: przyczyną B1 są nieaktualne `productId` po ponownym seedzie, a `.catch(() => null)` ukrywa błąd zapisu. Do sprawdzenia na czystej bazie z logami błędów.
- Założenie: wcześniej koszyk gościa w tym teście nie był pusty; jego pochodzenie nie zostało ustalone. Test nie przeprowadzono na czystym stanie.

## Propozycje zmian (do zatwierdzenia)

1. Jeden źródłowy plik dla limitów i treści komunikatu (np. `lib/constants/`), importowany po stronie serwera i klienta.
2. Walidacja ilości (max 10) i `stock` w `updateDbCartQuantity` oraz przy zwiększaniu pozycji w `addToDbCart`.
3. W `mergeGuestCart` zastąpić `break` pominięciem pojedynczej pozycji (`continue`), aby późniejsze pozycje konta nie były pomijane (B2).
4. Obsługa `.catch(() => null)` w `mergeGuestCart`: nie połykać błędu cicho, lecz zapisać go w logu serwera, a w odpowiedzi zwrócić liczbę pominiętych pozycji (bez komunikatu UI, zgodnie z zasadą 5).
5. Mechanizm koszyka gościa po stronie serwera (zob. sekcja wyżej).

## Weryfikacja

- Wykonano: przegląd kodu (bez zmian) i ręczne testy scenariuszy z 2026-12-03 (wyniki przeniesione do tego dokumentu i do specyfikacji).
- Nie wykonano: testów automatycznych, testów E2E, uruchomienia aplikacji.
