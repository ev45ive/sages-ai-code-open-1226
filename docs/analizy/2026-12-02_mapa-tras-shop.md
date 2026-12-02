# Analiza: mapa tras `(shop)/` (metoda 1 – kontekst i mapa terenu)

Źródło metodyki: [przewodnik-po-analizie.md](../notatki/przewodnik-po-analizie.md), sekcja 1.

## Zakres

- **Metoda:** 1. Kontekst i mapa terenu (wybór użytkownika).
- **Zakres:** tylko katalog `app/(shop)/` (sklep i konto). Bez `app/(auth)/`, `app/api/`, `app/debug/`, `app/workshop/`.
- **Tryb:** wyłącznie odczyt, bez zmian w kodzie.
- **Narzędzia:** grep / glob, view.
- **Źródła:** `app/` (strony, layouty, route handlers).
- **Pytania pomocnicze do kontekstu:** [lib/session.ts](../../lib/session.ts), [lib/actions/](../../lib/actions/), [lib/products.ts](../../lib/products.ts), [lib/db.ts](../../lib/db.ts).

## Kroki i postęp

Legenda: ⬜ do zrobienia · 🔄 w trakcie · ✅ zrobione · ⏸️ wstrzymane

| # | Krok | Status |
|---|------|--------|
| 0 | Ustalenie zakresu i metody z użytkownikiem | ✅ |
| 1 | Inwentaryzacja plików w `app/(shop)/` (strony, layouty, loading/error) | ✅ |
| 2 | Klasyfikacja tras: publiczne vs. wymagające sesji | ✅ |
| 3 | Przepływ danych per trasa: wywołania `lib/actions`, `lib/products`, `lib/db`, `lib/session` | ✅ |
| 4 | Mapa końcowa: trasa → plik → typ (server/client) → zależności → wpływ na bazę | ✅ |
| 5 | Wnioski i otwarte pytania, decyzja o kolejnych krokach lub zakończeniu | ✅ |
| 6 | Zakończenie analizy i podsumowanie w handoff | ✅ |

## Mapa tras

Ochrona: **proxy** = [proxy.ts](../../proxy.ts) (prefiksy `/account`, `/checkout`); **layout** = guard w layoucie; **brak** = publiczne.

| Trasa | Plik | Typ | Ochrona | Zależności | Wpływ na bazę |
|-------|------|-----|---------|------------|---------------|
| `/` | `app/(shop)/page.tsx` | server | brak | `lib/products` (`getFeaturedProducts`), `ProductCard` | odczyt |
| `/products` | `app/(shop)/products/page.tsx` | server, `searchParams` | brak | `lib/products` (`getProducts`, `getCategories`), `FilterBar`, `ProductCard` | odczyt |
| `/products/[slug]` | `app/(shop)/products/[slug]/page.tsx` | server, `generateMetadata` | brak | `lib/products` (`getProduct`, `formatPrice`), `AddToCartButton` | odczyt |
| `/cart` | `app/(shop)/cart/page.tsx` | client | brak | `hooks/useCart`, `store/cart` (Zustand), `CartItem`, `CartSummary` | brak bezpośrednio (przez `useCart` → `/api/cart` dla zalogowanych) |
| `/checkout/delivery` | `app/(shop)/checkout/delivery/page.tsx` | client | proxy | `AddressSchema`, `useCart`, react-hook-form | brak |
| `/checkout/payment` | `app/(shop)/checkout/payment/page.tsx` | client | proxy + `createOrder` | `lib/actions/checkout`, `lib/validations/checkout`, `lib/constants/checkout`, `useCart` | zapis (zamówienie, czyszczenie koszyka) |
| `/checkout/success` | `app/(shop)/checkout/success/page.tsx` | server, `?orderId` | proxy + `getOrderDetail` | `lib/actions/checkout`, `lib/products` | odczyt |
| `/account` (layout) | `app/(shop)/account/layout.tsx` | server layout | proxy + layout (`redirect`) | `lib/session` (`getSessionUser`) | brak |
| `/account/profile` | `app/(shop)/account/profile/page.tsx` | server | proxy + layout | `lib/session` | brak (dane z sesji) |
| `/account/orders` | `app/(shop)/account/orders/page.tsx` | server | proxy + layout | `lib/actions/checkout` (`getOrderHistory`), `lib/format` | odczyt |
| `/account/orders/[id]` | `app/(shop)/account/orders/[id]/page.tsx` | server, `params` | proxy + layout + `getOrderDetail` | `lib/actions/checkout`, `lib/format` | odczyt (filtr `id` + `userId`) |
| `/account/loyalty` | `app/(shop)/account/loyalty/page.tsx` | server (stub) | proxy + layout | brak importów | brak (stub) |
| layout sklepu | `app/(shop)/layout.tsx` | layout | brak | `Header`, `Footer` | brak |

## Źródła użyte

Format: ścieżka : numer linii, nazwa zasobu / narzędzia.

**Narzędzia:** glob (lista plików `app/`, `hooks/`, `store/`, `proxy.ts`), grep (ripgrep, importy/guardy/eksporty), view (odczyt fragmentów).

Trasy (`app/(shop)/`):
- [page.tsx](../../app/(shop)/page.tsx) : 1, 5 — `HomePage`, `getFeaturedProducts`
- [layout.tsx](../../app/(shop)/layout.tsx) : 1–5 — `ShopLayout`, Header/Footer
- [products/page.tsx](../../app/(shop)/products/page.tsx) : 1–2, 15 — `ProductsPage`, `searchParams`
- [products/[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx) : 2, 8, 18 — `generateMetadata`, `ProductPage`
- [cart/page.tsx](../../app/(shop)/cart/page.tsx) : 1, 5–6, 11 — `'use client'`, `useCart`, `useCartStore`
- [checkout/delivery/page.tsx](../../app/(shop)/checkout/delivery/page.tsx) : 1, 7, 25 — `'use client'`, `AddressSchema`
- [checkout/payment/page.tsx](../../app/(shop)/checkout/payment/page.tsx) : 1, 8, 13, 24 — `'use client'`, `createOrder`, `DELIVERY_OPTIONS`
- [checkout/success/page.tsx](../../app/(shop)/checkout/success/page.tsx) : 1, 9–15 — `getOrderDetail`, `notFound`
- [account/layout.tsx](../../app/(shop)/account/layout.tsx) : 2, 5–7 — `getSessionUser`, `redirect('/login?next=…')`
- [account/profile/page.tsx](../../app/(shop)/account/profile/page.tsx) : 1–6 — guard w stronie
- [account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx) : 2, 13–14 — `getOrderHistory`
- [account/orders/[id]/page.tsx](../../app/(shop)/account/orders/[id]/page.tsx) : 2, 15–21 — `getOrderDetail(id)`
- [account/loyalty/page.tsx](../../app/(shop)/account/loyalty/page.tsx) : 1 — `LoyaltyPage` (stub)

Ochrona i dane (poza `app/(shop)/`, ale wymagane do kroków 2–3):
- [proxy.ts](../../proxy.ts) : 4 (`PROTECTED_PREFIXES`), 8–9, 21–22 (`config.matcher`)
- [lib/session.ts](../../lib/session.ts) : 11–13 — `getSessionUser`
- [lib/session-token.ts](../../lib/session-token.ts) : 5 (TTL 30 min), 19–29 — `decodeSession` (HMAC-SHA256 + `expiresAt`)
- [lib/actions/checkout.ts](../../lib/actions/checkout.ts) : 27–29 (`createOrder`, guard), 39 (koszyk z DB), 122–127 (`getOrderHistory`), 133–138 (`getOrderDetail`, filtr `userId`)
- [lib/actions/cart.ts](../../lib/actions/cart.ts) : 11–16 (`getDbCart`), 96–97 (`mergeGuestCart`)
- [hooks/useCart.ts](../../hooks/useCart.ts) : 3, 10, 37–39, 50 — hybryda: gość (store) vs. zalogowany (`/api/cart`)
- [store/cart.ts](../../store/cart.ts) : 4, 23–24, 59 — Zustand `persist`, klucz `shopeasy-guest-cart`
- `app/api/cart/route.ts` — istnieje (glob), nieprzeczytany w tym kroku

## Wnioski

1. **Ochrona tras jest dwuwarstwowa.** `proxy.ts` blokuje `/account` i `/checkout` bez ważnej sesji, a `account/layout.tsx` i `createOrder` (checkout.ts:29) mają własne guardy. Weryfikacja HMAC i wygaśnięcia (session-token.ts:19–29) jest spójna między proxy a serwerem.
2. **Dostęp do danych zamówień jest zawężony do właściciela.** `getOrderDetail` filtruje po `id` i `userId` (checkout.ts:138), więc `/account/orders/[id]` i `/checkout/success` nie ujawniają cudzych zamówień. Gość dostaje `null` → `notFound()`.
3. **Koszyk ma dwa źródła prawdy.** Gość: `localStorage` przez Zustand (`shopeasy-guest-cart`). Zalogowany: baza przez `/api/cart` i `lib/actions/cart`. `createOrder` czyta koszyk z bazy (checkout.ts:39), więc poprawność zamówienia zależy od scalenia koszyka gościa (`mergeGuestCart`) po zalogowaniu. To najbardziej kruchy punkt przepływu.
4. **Strony `checkout/delivery` i `checkout/payment` są klientowe.** Ich ochrona opiera się wyłącznie na proxy. Logika zapisu jest po stronie serwera (`createOrder`), więc nie ma luki, ale UI zależy od poprawnej odpowiedzi `{ error }`.
5. **Strony produktów czytają bazę bezpośrednio** przez `lib/products` (server components), bez warstwy API. Tylko koszyk ma route handler (`app/api/cart`).
6. **`/account/loyalty` to stub** bez danych i importów. Trasa jest chroniona, ale nie ma funkcji.
7. **Brak `loading.tsx` i `error.tsx`** w `app/(shop)/` (glob nie zwrócił ich).

## Otwarte pytania

1. Kiedy wywoływany jest `mergeGuestCart` (po logowaniu w `api/auth/login` czy w `hooks/useCart`)? Czy koszyk gościa jest czyszczony po scaleniu?
2. Czy `checkout/payment` obsługuje `{ error }` z `createOrder` (np. pusty koszyk, brak adresu)?
3. Czy `products/page.tsx` waliduje `searchParams` (kategorie, sortowanie, ceny) przed przekazaniem do `getProducts`?
4. Czy `app/api/cart/route.ts` sprawdza sesję i własność koszyka? (Nieprzeczytane.)
5. Czy `/account/loyalty` to planowana funkcja, czy trasa do usunięcia?
6. Czy brak `loading.tsx` / `error.tsx` jest świadomy?

## Zakończenie

Status: ✅ **analiza zakończona** (decyzja użytkownika po kroku 5).

Podsumowanie: `app/(shop)/` ma 13 plików tras (publiczne sklep, checkout, konto). Ochrona działa w dwóch warstwach (proxy + layout/server actions), dostęp do zamówień jest zawężony do `userId`. Najbardziej kruchy punkt to przejście koszyka gość → zalogowany (`mergeGuestCart`), od którego zależy poprawność `createOrder`.

Zalecane dalsze kroki (poza tą analizą, do osobnych zadań):
- Sprawdzić `mergeGuestCart` i `app/api/cart/route.ts` (otwarte pytania 1 i 4).
- Sprawdzić obsługę `{ error }` w `checkout/payment` (pytanie 2).
- Sprawdzić walidację `searchParams` w `products/page.tsx` (pytanie 3).
- Rozważyć `loading.tsx` / `error.tsx` lub potwierdzić, że brak ich jest celowy (pytanie 6).
