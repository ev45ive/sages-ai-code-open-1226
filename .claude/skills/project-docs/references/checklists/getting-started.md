# Checklista: docs/getting-started.md

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `docs/getting-started.md`
- **Szablon:** [templates/getting-started.md](../templates/getting-started.md)

## Triggery

- Zmiana skryptów `dev`, `seed`, `workshop:setup`, `build`, `start` w `package.json`.
- Zmiana `prisma/schema.prisma` lub dodanie migracji (kroki bazy).
- Zmiana `.env.example` (kroki konfiguracji).
- Zmiana wymagań (wersja Node, zewnętrzne narzędzia).

## Procedura

1. Odczytaj `package.json` (`scripts`, `prisma.seed`) i ustal kolejność: instalacja, konfiguracja, baza, uruchomienie.
2. Odczytaj `.env.example`. Wypisz zmienne wymagane (bez wartości domyślnej) i zaznacz je w kroku 2.
3. Odczytaj `prisma/schema.prisma` (datasource i generator), żeby ustalić, czy potrzebna jest migracja lub `generate`.
4. Odczytaj `scripts/dev.mjs` i `scripts/workshop-setup.mjs`, żeby opisać, co robią skrypty (krótko, bez szczegółów implementacji).
5. Ustal adres uruchomienia (port) z `scripts/dev.mjs` lub konfiguracji Next.js.
6. Wypełnij szablon. Każdy krok to jedna komenda lub jedna czynność.
7. Jeśli akceptowane, uruchom komendy z sekcji „Komendy” i zapisz, czy przeszły. Wyniki z błędami dopisz do „Znanych problemów”.
8. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Komendy | `package.json` → `scripts` | `dev`: `node scripts/dev.mjs`, `seed`: `tsx prisma/seed.ts` |
| Seed | `package.json` → `prisma.seed` | `tsx prisma/seed.ts` |
| Zmienne | `.env.example` | `DATABASE_URL`, `SESSION_SECRET` |
| Baza | `prisma/schema.prisma` | SQLite (`file:./workshop.db`) |
| Setup | `scripts/workshop-setup.mjs` | generuje `SESSION_SECRET` |
| Port i tryb dev | `scripts/dev.mjs`, `next.config.*` | sprawdzić, nie zakładać `3000` |

## Pytania

- Czy projekt ma być uruchamiany w Dockerze? (wymagane, jeśli istnieje `Dockerfile` lub `docker-compose*`)
- Które dane seed są potrzebne do sprawdzenia aplikacji? (opcjonalne)
- Znane problemy przy instalacji, np. zależności natywne (opcjonalne)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `npm install` | po zmianie `package.json` lub przy pierwszym uruchomieniu | sprawdza, czy zależności instalują się czysto |
| `npm run workshop:setup` | po zmianie skryptu setup lub `.env.example` | potwierdza kroki konfiguracji |
| `npm run seed` | po zmianie seed lub schematu | potwierdza, że dane przykładowe się tworzą |
| `npm run dev` | po zmianie skryptu dev | potwierdza, że aplikacja startuje (uruchomienie w tle, zatrzymaj po sprawdzeniu) |

## Checklista

- [ ] Kroki są w kolejności, w której da się je wykonać od zera.
- [ ] Każda zmienna wymagana z `.env.example` jest wymieniona w kroku konfiguracji.
- [ ] Wszystkie komendy istnieją w `package.json`.
- [ ] Opisany jest adres uruchomienia i sposób weryfikacji (co widać).
- [ ] Znane problemy mają objaw, przyczynę i rozwiązanie.
- [ ] Brak wartości sekretów w dokumencie.
