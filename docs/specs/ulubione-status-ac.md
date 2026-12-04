# Stan realizacji: ulubione

Specyfikacja: [ulubione-specyfikacja.md](ulubione-specyfikacja.md)  
Ostatnia aktualizacja: 2026-12-04

## Status kryteriów

Legenda: ✅ spełnione · ❌ niespełnione · ⬜ nie sprawdzono

| ID | Temat (skrót) | Status | Metoda i data | Dowód / uwagi |
| --- | --- | --- | --- | --- |
| K10 | Verify K10: favorites actions reject guest mutations without touching data | ✅ | test automatyczny (integration), bramka + mutacja + ac-verifier, 2026-12-04 | docs/factory/ulubione-f1/slices/K10.md; Uruchomiono `npm test -- -t "K10:"`: 1 plik zaliczony, 2 pominięte; 4 testy zaliczone, 13 pominiętych. Macierz w tests/integration/favorites.test.ts: - :56-60 odrzucenie addFavorite bez sesji, komunikat 'Zaloguj się, aby dodać do ulubionych.', tabela Favorite bez zmian (dokładnie 1 wiersz fav-other/fa) - :63-67 odrzucenie removeFavorite bez sesji, komunikat |

## Obserwacje i warunki sprawdzenia

- Statusy z przebiegów fabryki zapisuje `scripts/factory/integrate.mjs` po bramce i werdykcie `ac-verifier`.
