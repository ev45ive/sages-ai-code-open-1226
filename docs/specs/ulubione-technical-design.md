# Projekt techniczny: Ulubione produkty (faza 1)

Status: propozycja planisty fabryki (`ulubione-f1`, 2026-12-04), do akceptacji na bramce planu. Nie jest wymaganiem; wymagania i kryteria: [ulubione-specyfikacja.md](ulubione-specyfikacja.md), decyzje P1–P7: [ulubione-otwarte-pytania.md](ulubione-otwarte-pytania.md).  
Źródła stanu kodu: [schema.prisma](../../prisma/schema.prisma), [cart.ts](../../lib/actions/cart.ts), [session.ts](../../lib/session.ts), [ProductCard.tsx](../../components/products/ProductCard.tsx), [products/page.tsx](../../app/(shop)/products/page.tsx), [(shop)/page.tsx](../../app/(shop)/page.tsx), [products/[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx), [account/layout.tsx](../../app/(shop)/account/layout.tsx), [account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx), [login/page.tsx](../../app/(auth)/login/page.tsx), [proxy.ts](../../proxy.ts), [seed.ts](../../prisma/seed.ts), [merge-guest-cart.test.ts](../../tests/integration/merge-guest-cart.test.ts), [product-card.ts](../../tests/e2e/pages/product-card.ts), [fixtures.ts](../../tests/e2e/fixtures.ts).

Projekt obejmuje całą fazę 1 (K1–K17), także kryteria odłożone na kolejny przebieg (K9, K11, K13, K14, K15, K17). Faza 2 jest tylko zarysowana (sekcja „Faza 2: punkty zaczepienia”).

## Kontekst i wymagania

- Ulubione tylko dla zalogowanego (U1, U4); bez duplikatów (U2); jeden stan serca na karcie, stronie produktu i liście, także po przeładowaniu (U3); bez limitu (U5).
- Gość: serce nieaktywne, kliknięcie → `/login?next=<pathname>`, bez zapisu i bez automatycznego dodania po logowaniu (P1).
- Lista `/account/favorites`: najnowsze na górze (P3), bez „Dodaj do koszyka” (P2), usuwanie bez potwierdzenia (P4); serce także dla stanu 0 (P6); link w menu konta (P7).
- Ograniczenia repo: bez nowych zależności (ikona serca z `lucide-react`, już w [package.json](../../package.json)); Server Actions wg [cart.ts](../../lib/actions/cart.ts); zmiana schematu przez `node scripts/factory/db-sync.mjs .`.

## Proponowane rozwiązanie i alternatywy

### Wybrany wariant A: tabela `Favorite` + Server Actions + stan serca renderowany na serwerze

- Zapis w bazie, tabela `Favorite` z unikalną parą `(userId, productId)` (wzorzec `CartItem`).
- Mutacje i odczyty w `lib/actions/favorites.ts` (`'use server'`), sesja przez `getSessionUser()` z [session.ts](../../lib/session.ts), `revalidatePath` po mutacji (wzorzec [cart.ts](../../lib/actions/cart.ts)).
- Strony serwerowe (`/`, `/products`, `/products/[slug]`) pobierają zbiór ID ulubionych zalogowanego użytkownika i przekazują do klienta `isFavorite` oraz `isLoggedIn`. Klientowy `FavoriteButton` trzyma stan lokalny (natychmiastowa zmiana `aria-pressed`) i wywołuje akcję.

Uzasadnienie: stan po przeładowaniu wynika wprost z bazy (U3, K4) bez migotania i bez dodatkowego żądania z klienta; U4 egzekwowane w jednym miejscu (akcja); minimalna liczba nowych elementów; wzorce już obecne w repo.

### Alternatywy (odrzucone dla fazy 1)

| Wariant | Opis | Powód odrzucenia |
|---|---|---|
| B: store zustand + route handler `GET /api/favorites` | Klient pobiera ulubione po załadowaniu, jak koszyk (`store/cart.ts`, `hooks/useCart.ts`) | Dodatkowe żądanie, serce chwilowo w złym stanie po przeładowaniu (ryzyko flaky K4); więcej kodu. Rozważyć w fazie 2 dla gościa. |
| C: route handlery `POST/DELETE /api/favorites` zamiast Server Actions | REST jak `app/api/auth/*` | Brak potrzeby publicznego API; Server Actions to konwencja domen (`lib/actions/`). |
| D: pole JSON z ID produktów w `User` | Jedna kolumna | Brak gwarancji U2 w bazie, brak `createdAt` do sortowania (P3), brak kaskady przy usunięciu produktu. |

## Dane, kontrakty i przepływy

### Model danych ([schema.prisma](../../prisma/schema.prisma))

```prisma
model Favorite {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  productId String
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, productId])
}
```

- `User.favorites Favorite[]`, `Product.favorites Favorite[]`.
- `onDelete: Cascade` po stronie produktu: usunięcie produktu z katalogu usuwa pozycje ulubionych (lista nie pokazuje nieistniejących produktów; przygotowanie pod P10 w fazie 2).
- Seed ([seed.ts](../../prisma/seed.ts)): dodać `await db.favorite.deleteMany()` na początku bloku czyszczenia (przed `product`/`user`). Seed nie tworzy ulubionych (testy ustawiają je same).
- Zmiana schematu: `node scripts/factory/db-sync.mjs .` (tylko w pierwszym plastrze).

### Kontrakty akcji (`lib/actions/favorites.ts`, `'use server'`)

| Funkcja | Wejście | Wynik | Zachowanie |
|---|---|---|---|
| `addFavorite(productId: string)` | ID produktu | `{ success: true } \| { error: string }` | Brak sesji → `{ error: 'Zaloguj się, aby dodać do ulubionych.' }`, bez zapisu (U4). Produkt nie istnieje → `{ error: 'Produkt nie istnieje.' }`. Inaczej `db.favorite.upsert` po `userId_productId` (`update: {}`) — idempotentne, bez błędu przy ponownym dodaniu (U2, K12). Brak sprawdzania stanu magazynu (P6) i limitu (U5). |
| `removeFavorite(productId: string)` | ID produktu | `{ success: true } \| { error: string }` | Brak sesji → `{ error: 'Zaloguj się, aby zarządzać ulubionymi.' }`, bez zmian (U4). Inaczej `deleteMany({ where: { userId, productId } })` — idempotentne. |
| `getFavoriteProductIds()` | — | `string[]` | Gość → `[]`. Używane przez strony z sercem. |
| `getFavorites()` | — | `Favorite & { product }[]` | Gość → `[]`. `orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]` (P3; drugi klucz rozstrzyga remis znacznika czasu). |

Po mutacji: `revalidatePath('/', 'layout')` (obejmuje `/`, `/products`, `/products/[slug]`, `/account/favorites`). Wynik `error` nie jest pokazywany jako toast (poza zakresem); `FavoriteButton` cofa stan lokalny.

Walidacja wejścia: `productId` to niepusty string; przy potrzebie schemat zod w `lib/validations/favorites.ts` (wzorzec `lib/validations/`). Założenie: wystarczy sprawdzenie istnienia produktu w bazie.

### UI

| Element | Plik | Kontrakt |
|---|---|---|
| `FavoriteButton` (`'use client'`) | `components/products/FavoriteButton.tsx` | Props: `productId`, `initialFavorite: boolean`, `isLoggedIn: boolean`. `<Button type="button" aria-pressed={pressed} aria-label={pressed ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}>` z ikoną `Heart` (`lucide-react`, wypełniona gdy aktywne). Gość: `router.push('/login?next=' + encodeURIComponent(usePathname()))`, bez wywołania akcji (K8, P1). Zalogowany: optymistyczna zmiana `pressed`, `startTransition` + akcja; przy `error` powrót do poprzedniego stanu. Nie blokowany przy `stock === 0` (P6). |
| Karta produktu | [ProductCard.tsx](../../components/products/ProductCard.tsx) | Nowe propsy `isFavorite?: boolean`, `isLoggedIn?: boolean`; serce w rogu karty (poza `<Link>`), widoczne także przy „Niedostępny”. |
| Strony z kartą | [products/page.tsx](../../app/(shop)/products/page.tsx), [(shop)/page.tsx](../../app/(shop)/page.tsx) | `const [user, favIds] = await Promise.all([getSessionUser(), getFavoriteProductIds()])`; `isFavorite={favIds.includes(product.id)}`, `isLoggedIn={!!user}`. |
| Strona produktu | [products/[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx) | `FavoriteButton` obok `AddToCartButton` (także dla stanu 0). |
| Lista ulubionych | `app/(shop)/account/favorites/page.tsx` (serwer) | `<h1>Ulubione</h1>`; pusty stan wg [account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx): „Nie masz jeszcze ulubionych produktów.” + `<Link href="/products">Przejdź do sklepu →</Link>`. Lista `<ul aria-label="Ulubione produkty">`, `<li>` na pozycję: `Image` (alt = nazwa), `Link` z nazwą do `/products/<slug>`, `formatPrice` z [lib/format.ts](../../lib/format.ts), `Badge` „Niedostępny” przy `stock === 0` (jak w karcie), `RemoveFavoriteButton`. Bez „Dodaj do koszyka”. |
| Przycisk usuwania | `components/favorites/RemoveFavoriteButton.tsx` (`'use client'`) | „Usuń z ulubionych”; wywołuje `removeFavorite`, bez dialogu i bez „Cofnij” (P4); odświeżenie listy przez `revalidatePath` w akcji (+ `router.refresh()` jako zabezpieczenie). |
| Menu konta | [account/layout.tsx](../../app/(shop)/account/layout.tsx) | Nowy wpis `{ href: '/account/favorites', label: 'Ulubione' }` po „Program lojalnościowy”. |

### Przepływy

- Zalogowany, serce: klik → stan lokalny → `addFavorite`/`removeFavorite` → `revalidatePath` → kolejne wejście lub przeładowanie renderuje stan z bazy (U3).
- Gość, serce: klik → `/login?next=%2Fproducts` (lub `%2Fproducts%2F<slug>`) → logowanie → `router.push(next)` ([login/page.tsx](../../app/(auth)/login/page.tsx)); nic nie zapisano (K8, K17).
- Gość, `/account/favorites`: istniejąca ochrona w [proxy.ts](../../proxy.ts) → `/login?next=%2Faccount%2Ffavorites` (K9; do potwierdzenia testem, kod bez zmian).
- Izolacja kont (U1, K11): wszystkie zapytania filtrowane `userId` z sesji; ID użytkownika nigdy nie przychodzi z klienta.

## Błędy, wdrożenie i weryfikacja

- Brak sesji w akcji → `{ error }`, nic nie zapisane; UI cofa stan (sytuacja tylko przy wygasłej sesji, bo gość nie wywołuje akcji).
- Nieistniejący produkt → `{ error: 'Produkt nie istnieje.' }`.
- Wyścig dwóch dodań (dwie karty przeglądarki) → `upsert` + `@@unique` gwarantują jedną pozycję (K12).
- Wdrożenie: `db-sync` (nowa tabela, bez migracji danych), seed czyści `Favorite`. Dokumentacja wg triggerów `project-docs` (`docs/glossary.md`, `docs/architecture.md`) — rola `docs-writer` na koniec fazy.
- Testy: integracyjne dla akcji (`tests/integration/favorites.test.ts`, mock `@/lib/session` i `next/cache` jak w [merge-guest-cart.test.ts](../../tests/integration/merge-guest-cart.test.ts)); E2E dla UI z page objectami w `tests/e2e/pages/`. Szczegóły: [ulubione-plan-weryfikacji.md](ulubione-plan-weryfikacji.md).

### Faza 2: punkty zaczepienia (szkic, zależny od P8–P10)

- `FavoriteButton` przyjmuje stan z propsów; w fazie 2 gałąź gościa zastąpi przekierowanie zapisem w `localStorage` (wzorzec `shopeasy-guest-cart`, [store/cart.ts](../../store/cart.ts)).
- Scalanie: akcja `mergeGuestFavorites(productIds)` analogiczna do `mergeGuestCart` w [cart.ts](../../lib/actions/cart.ts) (`createMany`/`upsert`, pomijanie nieistniejących produktów wg P10).
