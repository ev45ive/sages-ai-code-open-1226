# Checklista: docs/architecture.md

## Metadane

- **version:** 1
- **last_reviewed:** 2026-12-03
- **Ścieżka:** `docs/architecture.md`
- **Szablon:** [templates/architecture.md](../templates/architecture.md)

## Triggery

- Nowy katalog na poziomie `app/`, `lib/`, `components/`, `prisma/`, `scripts/`.
- Nowa integracja zewnętrzna (klient HTTP, SDK, webhook).
- Zmiana mechanizmu sesji lub autoryzacji (middleware, cookies).
- Nowy kluczowy przepływ biznesowy.

## Procedura

1. Odczytaj strukturę katalogów najwyższego poziomu i dopasuj odpowiedzialności.
2. Odczytaj `prisma/schema.prisma` i zidentyfikuj główne modele (do sekcji przepływów i słownika).
3. Znajdź punkty wejścia: route handlers, server actions, middleware.
4. Odczytaj middleware i mechanizm sesji, żeby opisać autoryzację.
5. Dla każdego kluczowego przepływu (maks. 3) prześledź ścieżkę: UI → handler/action → serwis → baza/integracja. Zapisz ścieżki plików.
6. Zaktualizuj diagram Mermaid tak, żeby odpowiadał kontenerom i zależnościom z kroków 1–5.
7. Sprawdź reguły zależności: czy UI nie importuje bezpośrednio z `prisma/` ani z kodu serwera. Zapisz tylko reguły, które kod rzeczywiście spełnia.
8. Przejdź checklistę i zaproponuj diff.

## Źródła

| Co | Gdzie | Przykład w tym repo |
|----|-------|---------------------|
| Struktura | listing katalogów | `app/`, `components/`, `lib/`, `prisma/`, `scripts/` |
| Model danych | `prisma/schema.prisma` | modele Prisma |
| Punkty wejścia | `app/**/route.ts`, `app/**/actions.ts` | grep `export async function` i `export const runtime` |
| Autoryzacja | `middleware.ts`, `lib/` (sesja) | grep `cookies`, `session` |
| Integracje | `lib/` (klienty), `.env.example` | `PAYMENT_MOCK_MODE` wskazuje integrację płatności |
| Przepływy | ścieżki z kroku 5 | przeglądane przez `grep` i `view` |

## Pytania

- Które przepływy są najważniejsze dla zespołu? (wymagane, jeśli zakres nie jest oczywisty)
- Czy istnieje zewnętrzny system, którego kod nie pokazuje? (opcjonalne)
- Czy są ograniczenia wdrożeniowe, np. SQLite tylko lokalnie? (opcjonalne)

## Komendy

| Komenda | Kiedy | Powód |
|---------|-------|-------|
| `npm run build` | po zmianie struktury lub punktów wejścia | potwierdza, że opisane ścieżki odpowiadają buildowi |

## Checklista

- [ ] Diagram odpowiada strukturze z kroku 1, bez nieistniejących kontenerów.
- [ ] Każdy opisany przepływ ma ścieżki plików, które istnieją.
- [ ] Opis autoryzacji zgadza się z kodem middleware i sesji.
- [ ] Reguły zależności są zweryfikowane w kodzie, nie zakładane.
- [ ] Linki do `env` i ADR działają.
- [ ] Brak wartości sekretów.
