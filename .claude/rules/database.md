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
