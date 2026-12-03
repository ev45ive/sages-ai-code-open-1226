# Checklista: .env.example

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `.env.example`
- **Szablon:** [templates/env.md](../templates/env.md)

## Triggery

- Nowy odczyt `process.env.*` w kodzie (`app/`, `lib/`, `prisma/`, `scripts/`).
- Usunięcie odczytu zmiennej, która nadal jest w `.env.example`.
- Zmiana wartości domyślnej lub znaczenia zmiennej.

## Procedura

1. Znajdź wszystkie odczyty zmiennych środowiskowych w kodzie (patrz „Źródła”).
2. Porównaj listę z zmiennymi w `.env.example`:
   - w kodzie, a brak w pliku: dodaj wpis,
   - w pliku, a brak w kodzie: sprawdź, czy używa jej `prisma/` lub konfiguracja, zanim usuniesz.
3. Dla każdej nowej zmiennej ustal: czy jest wymagana, wartość domyślną w kodzie, dozwolone wartości.
4. Jeśli to zmienna sekretna, wartość w pliku to pusta wartość lub placeholder, nigdy prawdziwy klucz.
5. Dodaj komentarz nad każdą zmienną (format z szablonu). Grupuj wpisy logicznie.
6. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Odczyty w kodzie | grep `process\.env\.` w `app/`, `lib/`, `prisma/`, `scripts/` | szukaj `process.env` |
| Konfiguracja Prisma | `prisma.config.*`, `prisma/schema.prisma` | `DATABASE_URL` |
| Konfiguracja Next.js | `next.config.*` | zmienne publiczne z prefiksem `NEXT_PUBLIC_` |
| Istniejący plik | `.env.example` | `DATABASE_URL`, `WORKSHOP_MODE`, `SESSION_SECRET`, `PAYMENT_MOCK_MODE`, `PAYMENT_TIMEOUT_MS` |

## Pytania

- Czy zmienna jest wymagana w dev, w prod, czy w obu? (wymagane dla każdej nowej zmiennej)
- Jakie są dozwolone wartości, np. `normal | error`? (wymagane, jeśli to przełącznik)
- Czy wartość domyślna z kodu ma być powtórzona w pliku? (opcjonalne)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `npm run workshop:setup` | po dodaniu zmiennej generowanej | potwierdza, że generator uwzględnia nową zmienną |

Komendy nie są wymagane do aktualizacji tego pliku.

## Checklista

- [ ] Każdy `process.env.*` z kodu ma wpis w pliku (poza zmiennymi systemowymi).
- [ ] Każdy wpis ma komentarz nad sobą: znaczenie, wymagalność, dozwolone wartości.
- [ ] Brak prawdziwych sekretów, tokenów i haseł.
- [ ] Usunięte zmienne nie są już odczytywane w kodzie.
- [ ] Kolejność grupowania jest zachowana.
