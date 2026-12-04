---
name: slice-planning
description: Planowanie fazy dla feature factory - z uzgodnionej specyfikacji tworzy technical design, plan weryfikacji, DAG plastrów (plan.md + plan.json) i context pack na każde kryterium. Użyj w roli slice-planner albo gdy użytkownik prosi o rozpisanie kryteriów na plastry do automatycznej realizacji.
---

# Planowanie plastrów (feature factory)

Kontekst: [factory.md](../../instructions/factory.md). Dokumenty `docs/specs/*` wg typów `technical-design` i `verification-plan` skilla [evolving-specs](../evolving-specs/SKILL.md).

## Wejście

- `docs/specs/<temat>-specyfikacja.md` (status „uzgodniona”) i `<temat>-otwarte-pytania.md`.
- Numer fazy i nazwa przebiegu (z promptu).
- Kod repo: wzorce do reużycia. Reguły obszarów: `.claude/rules/*.md`.

## Kroki

1. **Zakres:** kryteria fazy. Kryterium zależne od otwartego pytania (status inny niż rozstrzygnięte) pomiń i wypisz w `plan.md` jako zablokowane.
2. **Projekt techniczny** (`<temat>-technical-design.md`): model danych, kontrakty akcji i tras, przepływy UI, błędy i teksty, wpływ na seed, wybrany wariant z alternatywami. Podawaj istniejące wzorce ze ścieżkami (np. akcje wg `lib/actions/cart.ts`, sesja `getSessionUser()` z `lib/session.ts`).
3. **Plan weryfikacji** (`<temat>-plan-weryfikacji.md`): każde kryterium fazy ma scenariusz, dane i metodę.
4. **Plastry:** jeden plaster = jedno kryterium. Warstwa testu: najniższa, która wykaże zachowanie.

| Warstwa (`layers`) | Kiedy | Uwagi repo |
|---|---|---|
| `integration` | reguły, Server Actions, zapytania do bazy | Vitest uruchamia tylko `tests/integration/**/*.test.ts`; tymczasowa baza z `global-setup.ts`; mock `@/lib/session` i `next/cache` jak w `merge-guest-cart.test.ts` |
| `e2e` | przepływ użytkownika przez UI, stan po przeładowaniu | Playwright z `tests/e2e/fixtures.ts`, page objecty w `tests/e2e/pages/`, lokatory wg `.claude/rules/e2e.md`; baza seedowana przed testami |

Kryterium widoczne tylko wizualnie (wygląd) nie trafia do `plan.json`; wpisz je w `plan.md` jako „weryfikacja ręczna”.

5. **Zależności (DAG):** zmiana schematu i wspólne elementy (model, akcja, page object) w pierwszym plastrze; plastry, które z nich korzystają, zależą od niego. Dwa plastry bez zależności nie powinny zmieniać tych samych plików (mogą iść równolegle).
6. **Context pack** na każde kryterium: `docs/factory/<run>/slices/<K>.md` wg szablonu niżej.

## Wyjście

`docs/factory/<run>/plan.json` (czyta go `scripts/factory/run.mjs exec`):

```json
[
  { "k": "K1", "title": "krótki temat", "layers": ["integration", "e2e"], "dependsOn": [], "files": ["prisma/schema.prisma", "lib/actions/favorites.ts"] }
]
```

`docs/factory/<run>/plan.md`: tabela plastrów (K, temat, warstwy, zależności, ryzyko), kolejność, kryteria pominięte z powodem.

Szablon `slices/<K>.md`:

```markdown
# <K>: <temat>

## Context pack
- Kryterium: <ID i treść skopiowana ze specyfikacji, bez zmian>
- Przykłady: <dane wejściowe → oczekiwany wynik, teksty UI>
- Testy: <warstwy>; nazwy zaczynają się od "<K>: "; <plik testu, page object>
- Pliki (przewidywane): <lista>
- Wzorce do reużycia: <ścieżki>
- Zależności i założenia: <plastry, na których bazuje; co już istnieje>
- Ryzyka: <np. revalidatePath, stan po przeładowaniu>

## Dziennik implementera

## Werdykt weryfikatora
```

## Checklista

- [ ] Każde kryterium fazy jest w `plan.json` albo w `plan.md` jako zablokowane lub ręczne.
- [ ] `plan.json` jest poprawnym JSON-em, `dependsOn` wskazuje tylko K z planu, brak cykli.
- [ ] Każdy plaster ma co najmniej jedną warstwę automatyczną.
- [ ] Context pack zawiera treść kryterium bez zmian i konkretne przykłady.
- [ ] Brak nowych zależności npm; zmiana schematu jest w jednym, pierwszym plastrze.
