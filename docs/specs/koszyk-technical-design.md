# Koszyk: realizacja techniczna

Status: szkic (opis obecnej realizacji; propozycje nie są zatwierdzone)  
Źródła i data: kod z 2026-12-04; handoffy testowe z 2026-12-03 ([niezalogowany-koszyk](../testy/handoffs/2026-12-03-niezalogowany-koszyk.md), [łączenie koszyków](../testy/handoffs/2026-12-03-laczenie-koszykow-gosc-konto.md)).

Zachowanie widoczne dla użytkownika: [koszyk-specyfikacja.md](koszyk-specyfikacja.md). Pytania: [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md).

Legenda: **Fakt** = potwierdzone w kodzie lub handoffie (źródło w nawiasie). **Założenie** = niepotwierdzone. **Propozycja** = zmiana do rozważenia, nie decyzja.

## Miejsca przechowywania

| Stan | Mechanizm | Źródło |
|---|---|---|
| Gość | `localStorage`, klucz `shopeasy-guest-cart`, store zustand z `skipHydration` | [store/cart.ts](../../store/cart.ts) |
| Zalogowany | tabela `CartItem`, unikat `userId + productId`, kaskada przy usunięciu użytkownika | [prisma/schema.prisma](../../prisma/schema.prisma) |

Wybór źródła: `useCart` odczytuje `isLoggedIn` z `/api/auth/session` i zwraca `dbItems` albo `guestItems` ([hooks/useCart.ts](../../hooks/useCart.ts), linia 103).

Odczyt koszyka konta: `GET /api/cart` → `getDbCart` ([app/api/cart/route.ts](../../app/api/cart/route.ts), [lib/actions/cart.ts](../../lib/actions/cart.ts)).

## Mutacje

### Gość (klient)

- `addItem` w store: przy istniejącym `productId` zwiększa ilość, inaczej dopisuje pozycję ([store/cart.ts](../../store/cart.ts), `addItem`).
- Limit 5 różnych produktów sprawdzany w `useCart.addItem` przed wywołaniem store, z hardkodowanym komunikatem ([hooks/useCart.ts](../../hooks/useCart.ts), linie 123–130).
- `updateQuantity` i `removeItem` działają bez walidacji ilości ([store/cart.ts](../../store/cart.ts)).

### Zalogowany (serwer)

- `addToDbCart`: sprawdza sesję, istnienie produktu, `stock === 0` (KAT-05), istniejącą pozycję (zwiększa ilość) i limit `CART_LIMIT = 5` (BR-01) dla nowej pozycji ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 24–61).
- `updateDbCartQuantity`: `quantity <= 0` kończy się usunięciem; brak limitu ilości i brak sprawdzenia `stock` ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 72–84).
- `removeFromDbCart`, `clearDbCart`: usuwanie po `userId` ([lib/actions/cart.ts](../../lib/actions/cart.ts)).

### Łączenie (KOS-02)

- `useCart` po zalogowaniu wywołuje `mergeGuestCart` z pozycjami z `localStorage`; po `success` czyści store gościa ([hooks/useCart.ts](../../hooks/useCart.ts), linie 81–100).
- `mergeGuestCart`, dla każdej pozycji gościa ([lib/actions/cart.ts](../../lib/actions/cart.ts), linie 95–124):
  - istniejąca pozycja konta: `quantity = Math.max(konto, gość)` (linia 108);
  - nowa pozycja: liczy pozycje konta i przy `count >= CART_LIMIT` wykonuje `break` bez komunikatu (linie 111–112);
  - tworzenie pozycji z `.catch(() => null)`, błędy są połykane (linia 118).

## Limity: gdzie są zdublowane

| Limit | Miejsca | Uwagi |
|---|---|---|
| 5 różnych produktów | `CART_LIMIT` w [lib/actions/cart.ts](../../lib/actions/cart.ts); literał `5` i tekst komunikatu w [hooks/useCart.ts](../../hooks/useCart.ts) | Dwa źródła prawdy, zmiana wymaga edycji w obu miejscach |
| Komunikat o limicie | tekst w [lib/actions/cart.ts](../../lib/actions/cart.ts) i [hooks/useCart.ts](../../hooks/useCart.ts) | Treść zduplikowana |
| 10 szt. na pozycję | [components/products/AddToCartButton.tsx](../../components/products/AddToCartButton.tsx), linia 55 (`Math.min(10, stock)`); [components/cart/CartItem.tsx](../../components/cart/CartItem.tsx), linia 52 | Tylko UI, serwer nie waliduje |
| Stan magazynowy | [components/products/AddToCartButton.tsx](../../components/products/AddToCartButton.tsx) (wybór ilości); [lib/actions/cart.ts](../../lib/actions/cart.ts) (tylko `stock === 0` przy dodaniu) | Brak sprawdzenia `stock` przy zmianie ilości ani przy zwiększaniu istniejącej pozycji |

## Znane wady (z handoffów testowych)

Źródło: [łączenie koszyków](../testy/handoffs/2026-12-03-laczenie-koszykow-gosc-konto.md), sekcja „Błędy”.

| ID | Opis | Stan |
|---|---|---|
| B1 | Przy pierwszym łączeniu zniknęły 2 pozycje gościa (mimo wolnego limitu) | nieprzetestowane ponownie |
| B2 | Ilość przy łączeniu zależy od kolejności, bo `break` przerywa pętlę | potwierdzone ręcznie (Świeca: 2 zamiast max) |
| B3 | Pozycja ponad limit znika bez komunikatu | potwierdzone ręcznie |

- Założenie: przyczyną B1 są nieaktualne `productId` po ponownym seedzie, a `.catch(() => null)` ukrywa błąd zapisu. Do sprawdzenia na czystej bazie z logami błędów.
- Fakt: gość nie ma konta, więc serwer nie zna jego limitu; limit dla gościa działa tylko w kliencie.

## Propozycje (nie decyzje)

1. Jeden źródłowy plik dla limitów (np. `lib/constants/`) i import po obu stronach.
2. Walidacja ilości i `stock` w `updateDbCartQuantity` oraz przy zwiększaniu pozycji w `addToDbCart`.
3. Zastąpienie `break` w `mergeGuestCart` kontynuacją pętli z listą pominiętych pozycji w odpowiedzi.
4. Przy `.catch(() => null)` zwracać błąd lub zbierać go w odpowiedzi zamiast cichego pominięcia.

Decyzje biznesowe (`max` czy suma, komunikaty, Premium) są w [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md).

## Weryfikacja

- Wykonano: przegląd kodu i odczyt dwóch handoffów testów ręcznych (2026-12-03).
- Nie wykonano: testów automatycznych, testów E2E, uruchomienia aplikacji w tej sesji.
