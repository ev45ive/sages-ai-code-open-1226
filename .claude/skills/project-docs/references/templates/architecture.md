# Architektura

> Stan na: {{rrrr-mm-dd}} · Właściciel: {{zespół lub osoba}}

## Cel systemu

{{Dwa–trzy zdania: co system robi i dla kogo.}}

## Kontenery i zależności

```mermaid
flowchart LR
  Przeglądarka --> Frontend["Next.js (App Router)"]
  Frontend --> Backend["Route handlers / server actions"]
  Backend --> Prisma
  Prisma --> DB[("SQLite")]
  Backend --> Zewnętrzne["{{np. bramka płatności}}"]
```

## Struktura katalogów

| Ścieżka | Odpowiedzialność |
|---------|------------------|
| `app/` | {{strony i route handlers}} |
| `components/` | {{komponenty UI}} |
| `lib/` | {{logika współdzielona, serwisy}} |
| `prisma/` | {{schemat, migracje, seed}} |
| `scripts/` | {{skrypty pomocnicze}} |

## Warstwy i zasady zależności

- {{np. komponenty UI nie importują z `prisma/`}}
- {{np. dostęp do bazy tylko przez `lib/`}}

## Kluczowe przepływy

### {{Nazwa przepływu, np. Złożenie zamówienia}}

1. {{krok: kto, co, gdzie w kodzie (ścieżka)}}
2. {{}}

## Autoryzacja i sesja

{{Jak działa logowanie, gdzie jest sprawdzany dostęp, co chroni middleware.}}

## Konfiguracja

Zmienne: [.env.example](../.env.example).

## Powiązane decyzje

- [ADR](adr/README.md)
