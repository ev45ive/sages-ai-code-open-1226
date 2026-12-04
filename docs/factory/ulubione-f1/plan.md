# Plan przebiegu `ulubione-f1` (faza 1)

Źródła: [specyfikacja](../../specs/ulubione-specyfikacja.md), [projekt techniczny](../../specs/ulubione-technical-design.md), [plan weryfikacji](../../specs/ulubione-plan-weryfikacji.md), decyzja człowieka o zakresie (2026-12-04). Maszynowa wersja DAG: [plan.json](plan.json).

Wariant: tabela `Favorite` + Server Actions `lib/actions/favorites.ts` + stan serca renderowany na serwerze (uzasadnienie i alternatywy w projekcie technicznym).

## Plastry

| K | Temat | Warstwy | Zależy od | Ryzyko |
|---|---|---|---|---|
| K10 | Model `Favorite`, akcje z kontrolą sesji | integration | — | Średnie: zmiana schematu (`db-sync`), seed czyści `Favorite`; sprzątanie wspólnej bazy testowej |
| K12 | Ponowne dodanie bez duplikatu | integration | K10 | Niskie (`upsert` + `@@unique`) |
| K1 | Serce na karcie dodaje ulubiony | e2e | K10 | Średnie: nowy `FavoriteButton`, propsy w `ProductCard`, strony `/` i `/products` dynamiczne (sesja) |
| K2 | Serce na stronie produktu | e2e | K1 | Niskie |
| K3 | Aktywne serce usuwa (karta, strona) | e2e | K2 | Niskie; nie zmieniać `FavoriteButton` (równolegle K8) |
| K4 | Stan po przeładowaniu i między widokami | e2e | K2 | Średnie: `revalidatePath`, router cache; nie zmieniać `FavoriteButton` (równolegle K8) |
| K8 | Gość: przekierowanie na logowanie bez zapisu | e2e | K2 | Niskie: `next` tylko z `pathname` |
| K5 | Lista `/account/favorites` | e2e | K1 | Średnie: nowa strona, `RemoveFavoriteButton`, page object listy |
| K6 | Pusty stan listy | e2e | K5 | Niskie |
| K7 | Usuwanie z listy bez potwierdzenia | e2e | K6, K2 | Średnie: odświeżenie listy po akcji |
| K16 | Link „Ulubione” w menu konta | e2e | K5 | Niskie |

## Kolejność (DAG)

```
K10 ─┬─ K12
     └─ K1 ─┬─ K2 ─┬─ K3
            │      ├─ K4
            │      ├─ K8
            │      └─────────┐
            └─ K5 ─┬─ K6 ─── K7
                   └─ K16
```

Fale równoległe: 1) K10; 2) K12, K1; 3) K2, K5; 4) K3, K4, K8, K6, K16; 5) K7. Plastry jednej fali nie dzielą plików (sprawdzone w `files` w plan.json).

Budżet (30 USD): integracja tam, gdzie wystarcza (K10, K12); E2E po jednym pliku spec na plaster, bez dodatkowych scenariuszy ponad kryterium.

## Kryteria poza planem

| K | Powód |
|---|---|
| K9 | Odłożone (decyzja człowieka, 2026-12-04) — kolejny przebieg fazy 1 |
| K11 | Odłożone (decyzja człowieka) |
| K13 | Odłożone (decyzja człowieka) |
| K14 | Odłożone (decyzja człowieka) |
| K15 | Odłożone (decyzja człowieka) |
| K17 | Odłożone (decyzja człowieka) |
| K18–K25 | Faza 2, poza zakresem przebiegu; K23–K25 dodatkowo zablokowane przez P8–P10 |

Zablokowane otwartymi pytaniami w fazie 1: brak (P1–P7 rozstrzygnięte). Weryfikacja ręczna: brak (żadne kryterium fazy 1 nie jest czysto wizualne).

## Uwagi dla implementerów

- Dane E2E: A = „T-shirt bawełniany BasicTee” (`tshirt-basictee`, `PRODUCT_NAME`), B = „Słuchawki bezprzewodowe SoundMax X3” (`sluchawki-soundmax-x3`), konto `TEST_USER`.
- Seed nie jest uruchamiany przed każdym testem: test E2E ustawia stan wyjściowy przez UI (`ensureFavorite(false)` w page objecie) i sprząta ulubione po sobie.
- Zmiana schematu tylko w K10 (`node scripts/factory/db-sync.mjs .`).
