---
paths:
  - "prisma/**"
---

# Baza danych

Szkielet do rozszerzania. Fakty ze źródłem; reszta = `TODO`.

- Prisma 7 + SQLite przez `@prisma/adapter-better-sqlite3`; klient jako singleton w [lib/db.ts](../../lib/db.ts). Schemat: [schema.prisma](../../prisma/schema.prisma), konfiguracja CLI: [prisma.config.ts](../../prisma.config.ts).
- Baza lokalna `workshop.db` (`DATABASE_URL` w `.env`, nie w gicie). Nie czytaj ani nie modyfikuj pliku bazy bezpośrednio.
- Dane testowe: `npm run seed` ([seed.ts](../../prisma/seed.ts)). Setup: `npm run workshop:setup`.
- Zmiana schematu = aktualizacja `seed.ts` oraz (wg triggerów skilla `project-docs`) `docs/glossary.md`, `docs/architecture.md`.
- Komendy `prisma db push`, reset i seed tylko za zgodą użytkownika.
- TODO: strategia migracji (obecnie katalog `prisma/migrations` nie istnieje, setup używa `db push`).

## Przeglądanie bazy (MCP `dbhub`)

Serwer `dbhub` z [.mcp.json](../../.mcp.json), konfiguracja w [dbhub.toml](../../dbhub.toml): źródło `workshop` → `./workshop.db`, tryb **read-only**, max 1000 wierszy.

| Cel | Narzędzie |
|-----|-----------|
| Lista tabel + liczba wierszy | `search_objects` (`object_type: table`, `detail_level: summary`) |
| Kolumny / indeksy tabeli | `search_objects` (`object_type: column` lub `index`, `schema: main`, `table: <Nazwa>`) |
| Zapytanie | `execute_sql` (tylko `SELECT`; tabele mają nazwy modeli w PascalCase, np. `"Order"` w cudzysłowie) |

- Struktura: preferuj [schema.prisma](../../prisma/schema.prisma) (relacje, enumy); MCP do sprawdzenia stanu danych.
- Brak bazy → `npm run workshop:setup` (za zgodą użytkownika).
- Nie wypisuj wrażliwych kolumn (`User.passwordHash`, `User.verificationToken`, `PasswordResetToken.token`); pokazuj liczby/agregaty lub kolumny jawne.

## Konta testowe (seed)

Źródło: [seed.ts](../../prisma/seed.ts) (blok „Testowy użytkownik”). Tylko do lokalnego testowania, dane z seeda, nie produkcyjne.

| Konto | E-mail | Hasło | Uwagi |
|-------|--------|-------|-------|
| Jan Testowy (`user-workshop`) | `test@shopeasy.pl` | `Test1234!` | `emailVerified: true`, hasło hashowane bcryptjs (koszt 12) |

- Seed tworzy **jednego** użytkownika. Drugie konto wymaga ręcznej rejestracji albo rozszerzenia seeda (wymaga zgody użytkownika).
- Hasło zmienia się tylko w `seed.ts`; po zmianie `npm run seed` (za zgodą użytkownika) nadpisuje dane.
- Nie używać tych danych poza środowiskiem lokalnym.

## Pliki i komendy

| Co | Gdzie |
|----|-------|
| Schemat | [prisma/schema.prisma](../../prisma/schema.prisma) |
| Seed | [prisma/seed.ts](../../prisma/seed.ts) → `npm run seed` |
| Setup bazy + env | [scripts/workshop-setup.mjs](../../scripts/workshop-setup.mjs) → `npm run workshop:setup` |
| Config Prisma CLI | [prisma.config.ts](../../prisma.config.ts) |
| Klient w kodzie | [lib/db.ts](../../lib/db.ts) (`import { db } from '@/lib/db'`) |
