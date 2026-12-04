# Stan realizacji: ulubione

Specyfikacja: [ulubione-specyfikacja.md](ulubione-specyfikacja.md)  
Ostatnia aktualizacja: 2026-12-04

## Status kryteriów

Legenda: ✅ spełnione · ❌ niespełnione · ⬜ nie sprawdzono

| ID | Temat (skrót) | Status | Metoda i data | Dowód / uwagi |
| --- | --- | --- | --- | --- |
| K10 | Verify K10: favorites actions reject guest mutations without touching data | ✅ | test automatyczny (integration), bramka + mutacja + ac-verifier, 2026-12-04 | docs/factory/ulubione-f1/slices/K10.md; Uruchomiono `npm test -- -t "K10:"`: 1 plik zaliczony, 2 pominięte; 4 testy zaliczone, 13 pominiętych. Macierz w tests/integration/favorites.test.ts: - :56-60 odrzucenie addFavorite bez sesji, komunikat 'Zaloguj się, aby dodać do ulubionych.', tabela Favorite bez zmian (dokładnie 1 wiersz fav-other/fa) - :63-67 odrzucenie removeFavorite bez sesji, komunikat |
| K12 | Verify K12: re-adding a favorite is idempotent without error | ✅ | test automatyczny (integration), bramka + mutacja + ac-verifier, 2026-12-04 | docs/factory/ulubione-f1/slices/K12.md; npm test -- -t "K12:" → 2 passed, 17 skipped (1 file passed). Claim matrix: tests/integration/favorites.test.ts:88,90 toStrictEqual({success:true}) for both the first and the repeated add, so no error is returned; :100-102 two concurrent adds both return {success:true}; :93,:103 getFavorites() toMatchObject([{productId:'fa'}]), and array matching requires ex |
| K1 | Verify K1: product card heart adds product to account favorites | ✅ | test automatyczny (e2e), bramka + mutacja + ac-verifier, 2026-12-04 | docs/factory/ulubione-f1/slices/K1.md; Claim matrix (all ✅): logged-in precondition favorites-card.spec.ts:4-8; A not favorite favorites-card.spec.ts:13 -> product-card.ts:35-38 (aria-pressed false, name 'Dodaj do ulubionych'); click on /products favorites-card.spec.ts:11,15; aria-pressed=true and name 'Usuń z ulubionych' product-card.ts:35-38; saved on the account via page.reload() + expectFavori |
| K2 | Verify K2: product page heart adds product to account favorites | ✅ | test automatyczny (e2e), bramka + mutacja + ac-verifier, 2026-12-04 | docs/factory/ulubione-f1/slices/K2.md; node scripts/factory/db-sync.mjs . --seed-only → ok. npx playwright test --grep "K2:" → 1 passed (tests/e2e/favorites-product-page.spec.ts:12). Macierz: logowanie (spec:6-10), precondition ensureFavorite(false) (spec:15), klik serca na /products/tshirt-basictee (spec:14,17), aria-pressed="true" i nazwa „Usuń z ulubionych” (product-page.ts:24-27), zapis w konc |

## Obserwacje i warunki sprawdzenia

- Statusy z przebiegów fabryki zapisuje `scripts/factory/integrate.mjs` po bramce i werdykcie `ac-verifier`.
