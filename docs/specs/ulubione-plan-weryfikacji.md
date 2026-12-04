# Plan weryfikacji: Ulubione produkty (faza 1)

Status: propozycja planisty fabryki (`ulubione-f1`, 2026-12-04). Bez wyników; wyniki zapisuje `ulubione-status-ac.md`.  
Źródła: [ulubione-specyfikacja.md](ulubione-specyfikacja.md) (kryteria K1–K17), [ulubione-technical-design.md](ulubione-technical-design.md), [playwright.config.ts](../../playwright.config.ts), [tests/e2e/fixtures.ts](../../tests/e2e/fixtures.ts), [tests/integration/merge-guest-cart.test.ts](../../tests/integration/merge-guest-cart.test.ts), [seed.ts](../../prisma/seed.ts).

## Cel i zakres

Sprawdzenie kryteriów fazy 1. Przebieg `ulubione-f1` obejmuje K1–K8, K10, K12, K16; K9, K11, K13, K14, K15, K17 są odłożone do kolejnego przebiegu fazy 1 (decyzja człowieka, 2026-12-04), ale ich scenariusze są opisane niżej.

Dane (z seeda, [seed.ts](../../prisma/seed.ts)):

| Symbol | Produkt | Slug | Stan |
|---|---|---|---|
| A | „T-shirt bawełniany BasicTee” (`PRODUCT_NAME` w [fixtures.ts](../../tests/e2e/fixtures.ts)) | `tshirt-basictee` | > 0 |
| B | „Słuchawki bezprzewodowe SoundMax X3” | `sluchawki-soundmax-x3` | 15 |
| C | produkt ze slugiem `sneakersy-urbanrun-pro` | `sneakersy-urbanrun-pro` | 0 |

Konto: `test@shopeasy.pl` / `Test1234!` (`TEST_USER`). Integracja: własny użytkownik i produkty tworzone w teście (wzorzec `merge-guest-cart.test.ts`).

Zasady wspólne:
- E2E: lokatory a11y (`getByRole('button', { name: 'Dodaj do ulubionych' | 'Usuń z ulubionych' })`, atrybut `aria-pressed`), page objecty w `tests/e2e/pages/`. Test ustawia stan wyjściowy przez UI (np. `ensureFavorite(false)` na sercu) i sprząta po sobie, bo seed nie jest uruchamiany przed każdym testem.
- „Zapisany w ulubionych konta” w E2E wykazujemy przez przeładowanie strony (stan z bazy), a w integracji przez zapytanie `db.favorite`.

## Scenariusze i sposób sprawdzenia

| Kryterium (ID) | Scenariusz | Warunki i dane | Oczekiwany wynik | Metoda |
|---|---|---|---|---|
| K1 | Dodanie sercem na karcie | Zalogowany, A poza ulubionymi, `/products` | Serce A: `aria-pressed="true"`, nazwa „Usuń z ulubionych”; po przeładowaniu nadal aktywne | E2E `tests/e2e/favorites-card.spec.ts` |
| K2 | Dodanie sercem na stronie produktu | Zalogowany, A poza ulubionymi, `/products/tshirt-basictee` | Jak K1; po przeładowaniu aktywne | E2E `tests/e2e/favorites-product-page.spec.ts` |
| K3 | Usunięcie aktywnym sercem (karta i strona) | Zalogowany, A w ulubionych | `aria-pressed="false"`, „Dodaj do ulubionych”; po przeładowaniu nieaktywne; oba przypadki | E2E `tests/e2e/favorites-toggle-off.spec.ts` |
| K4 | Spójność po przeładowaniu i między widokami | Zalogowany; A dodany na karcie, B poza | Przeładowanie `/products`: A aktywne, B nieaktywne; `/products/<A>` aktywne, `/products/<B>` nieaktywne; po usunięciu A i przeładowaniu A nieaktywne | E2E `tests/e2e/favorites-reload.spec.ts` |
| K5 | Lista z dwiema pozycjami | Zalogowany, A i B dodane sercem | Nagłówek „Ulubione”; dokładnie 2 `listitem` w liście „Ulubione produkty”; linki do `/products/<slug>`; przyciski „Usuń z ulubionych” | E2E `tests/e2e/favorites-list.spec.ts` |
| K6 | Pusty stan | Zalogowany, brak ulubionych | „Nie masz jeszcze ulubionych produktów.”, link „Przejdź do sklepu →” z `href="/products"`; brak listy | E2E `tests/e2e/favorites-list.spec.ts` |
| K7 | Usunięcie z listy | Zalogowany, A i B w ulubionych | A znika od razu; brak `dialog`/`alertdialog` i „Cofnij”; B zostaje; po przeładowaniu brak A; serce A na `/products/<A>` nieaktywne; usunięcie B → pusty stan K6 | E2E `tests/e2e/favorites-list.spec.ts` |
| K8 | Gość klika serce | Gość na `/products` oraz na `/products/tshirt-basictee` | URL `/login?next=%2Fproducts` (odp. `%2Fproducts%2Ftshirt-basictee`); po zalogowaniu powrót na tę ścieżkę, a serce A ma `aria-pressed="false"` (nic nie zapisano; konto bez A na starcie) | E2E `tests/e2e/favorites-guest.spec.ts` |
| K9 *(odłożone)* | Gość otwiera listę | Gość | `/login?next=%2Faccount%2Ffavorites`; po zalogowaniu nagłówek „Ulubione” | E2E |
| K10 | Akcje bez sesji | Mock `getSessionUser` → `null`; w bazie ulubiony innego konta | `addFavorite`/`removeFavorite` zwracają `{ error }`; liczba i zawartość `Favorite` bez zmian | Integracja `tests/integration/favorites.test.ts` |
| K11 *(odłożone)* | Izolacja kont | Konto testowe ma A; konto B rejestrowane w teście | Konto B: pusty stan, serce A nieaktywne | E2E (lub integracja `getFavorites` dla dwóch użytkowników + E2E pustego stanu) |
| K12 | Ponowne dodanie | Zalogowany (mock), A w ulubionych | Drugie `addFavorite(A)` zwraca `{ success: true }`; `getFavorites()` zawiera A dokładnie raz | Integracja `tests/integration/favorites.test.ts` |
| K13 *(odłożone)* | Kolejność | Dodanie A, potem B | `getFavorites()` / lista: B, A | Integracja (kolejność) + opcjonalnie E2E |
| K14 *(odłożone)* | Zawartość pozycji | A i C w ulubionych | A: `img` alt = nazwa, link, cena jak na karcie, bez „Niedostępny”; C: „Niedostępny”; brak „Dodaj do koszyka” | E2E |
| K15 *(odłożone)* | Serce dla produktu niedostępnego | C poza ulubionymi | Serce C klikalne na karcie i stronie; stan po przeładowaniu; usunięcie działa | E2E (+ integracja `addFavorite` dla `stock: 0`) |
| K16 | Menu konta | Zalogowany, `/account/profile` | Link „Ulubione” obok „Profil”, „Historia zamówień”, „Program lojalnościowy”; klik → `/account/favorites`, nagłówek „Ulubione” | E2E `tests/e2e/favorites-menu.spec.ts` |
| K17 *(odłożone)* | Brak automatycznego dodania po logowaniu | Gość klika serce A na stronie A, loguje się | Na `/products/tshirt-basictee`, serce `aria-pressed="false"`; brak A na liście | E2E |

## Ograniczenia

- Brak weryfikacji wizualnej (wygląd ikony serca, układ karty) — żadne kryterium fazy 1 nie jest czysto wizualne.
- Brak testów wydajności i wyścigów poza K12 (idempotencja `upsert`).
- Ryzyko danych: A i B muszą być widoczne na pierwszej stronie `/products` (sortowanie `newest`, paginacja w [lib/products.ts](../../lib/products.ts)); gdyby nie były, test używa wyszukiwania `?q=`.
- Faza 2 (K18–K25) poza zakresem tego planu.
