# Słownik domenowy

- Modele i enumy: [schema.prisma](../../prisma/schema.prisma) (źródło prawdy, nie kopiuj list).
- Dane testowe: [seed.ts](../../prisma/seed.ts).

## Znaczniki reguł w komentarzach

Rozwinięcia prefiksów to założenia na podstawie kontekstu użycia.

| Prefiks | Założenie: obszar | Przykład |
|---------|-------------------|----------|
| `BR-NN` | reguły biznesowe | `BR-01` w [cart.ts](../../lib/actions/cart.ts): max 5 różnych produktów w koszyku |
| `REG-NN` | rejestracja i konto | `REG-03` w [login/route.ts](../../app/api/auth/login/route.ts) |
| `KAT-NN` | katalog produktów | `KAT-03` w [products.ts](../../lib/products.ts) |
| `KOS-NN` | koszyk | `KOS-02` w [cart.ts](../../lib/actions/cart.ts) |
| `CHK-NN` | checkout | `CHK-10` w [checkout.ts](../../lib/actions/checkout.ts) |

Pełny słownik: `docs/glossary.md` — **TODO** (nie istnieje); tworzony skillem `project-docs`.
