# Analiza: baza danych (`baza-danych`)

**Cel:** opisać model danych, relacje, miejsca zapisu i odczytu oraz ryzyka (np. brak indeksów, zbyt szerokie zapytania, brak sprawdzenia właściciela rekordu).

**Źródła:** `prisma/schema.prisma`, migracje (jeśli są), `prisma.config.*`, `lib/db*` / klient Prisma, `prisma/seed*`, akcje serwerowe i route handlery wywołujące bazę.

**Narzędzia:** view (schemat), grep (`prisma.`, nazwy modeli, `where:`), glob (migracje, seedy).

## Kroki

- [ ] Odczytaj schemat i zapisz modele, pola kluczowe, relacje i indeksy.
- [ ] Zmapuj miejsca zapisu i odczytu (grep na `prisma.<model>.`).
- [ ] Sprawdź, czy zapytania o dane użytkownika filtrują po właścicielu.
- [ ] Sprawdź seed i dane przykładowe.
- [ ] Zapisz wnioski, ryzyka i otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Tabela modeli z relacjami i miejscami użycia.
- Każde zapytanie o dane wrażliwe ma ocenę filtrowania po właścicielu.
