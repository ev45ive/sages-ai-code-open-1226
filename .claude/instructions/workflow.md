# Workflow rozwoju funkcji

Reużywalny przebieg od wymagań do regresji. `<temat>` to krótka nazwa funkcji lub zmiany. Nazwy i podział dokumentów: [specs.md](../rules/specs.md).

Pliki z `docs/specs/` czytaj tylko wtedy, gdy użytkownik wskaże temat lub plik ([CLAUDE.md](../../CLAUDE.md)).

## Przebieg

```
1. Specyfikacja ─► 2. Eksploracja ─► 3. Projekt techniczny ─► 4. Plan weryfikacji
       ▲                 │                     │                      │
       └──── pytania ────┘                     │                      ▼
       ▲                                       │               5. Implementacja
       └────────── luka w zasadach ────────────┘                      │
                                                                      ▼
   8. Zamknięcie ◄── 7. Regresja ◄──────────────────────────── 6. Weryfikacja AC
                                                          (niespełnione → 5)
```

Etap 0 (opcjonalny): nieznany obszar rozpoznaj skillem [project-analysis](../skills/project-analysis/SKILL.md).

## Etapy

| # | Etap | Skill / narzędzie | Wejście | Wyjście i sekcje | Bramka (kto) |
|---|---|---|---|---|---|
| 1 | Specyfikacja | [evolving-specs](../skills/evolving-specs/SKILL.md): `feature-spec`, `open-questions` | potrzeba, decyzje produktu | `<temat>-specyfikacja.md`: cel i zakres, scenariusze i reguły, kryteria akceptacji z ID; `<temat>-otwarte-pytania.md` | brak blokujących pytań (produkt) |
| 2 | Eksploracja | [scenario-test-run](../skills/scenario-test-run/SKILL.md) | kryteria akceptacji | handoff: warunki akceptacji, log, błędy, podsumowanie; `<temat>-status-ac.md` (stan wyjściowy) | każde kryterium ma status |
| 3 | Projekt techniczny | `evolving-specs`: `technical-design`; ADR przez [project-docs](../skills/project-docs/SKILL.md) | specyfikacja, status | `<temat>-technical-design.md`: kontekst, rozwiązanie i warianty, dane i przepływy, błędy i wdrożenie | wybrane warianty (dev) |
| 4 | Plan weryfikacji | `evolving-specs`: `verification-plan` | kryteria, projekt | `<temat>-plan-weryfikacji.md`: zakres, scenariusze i metoda, ograniczenia | każde kryterium z zakresu ma metodę |
| 5 | Implementacja | slot (patrz niżej) | kryteria, projekt, plan | kod i testy | [definition-of-done.md](definition-of-done.md) |
| 6 | Weryfikacja AC | Playwright, `scenario-test-run`, `evolving-specs`: `implementation-status` | plan, kod | `<temat>-status-ac.md`: status, metoda, dowód; handoff przy teście ręcznym | kryteria z zakresu spełnione (produkt i dev) |
| 7 | Regresja | `npx playwright test` ([commands.md](commands.md)) | cały zestaw testów | wynik zestawu; zmiany statusu, jeśli coś przestało działać | brak nowych błędów |
| 8 | Zamknięcie | `project-docs`, `/code-review`, [git.md](git.md) | diff | dokumentacja wg triggerów, commit i PR na prośbę użytkownika | review |

Reguły obszarów z `.claude/rules/` ładują się wg ścieżek edytowanych plików.

## Etap 5: slot na skill implementacyjny

**Skill: jeszcze niepodłączony.** Istnieje szkic [implementation](../skills/implementation/SKILL.md), do podłączenia po pilotażu. Do tego czasu implementację prowadzi agent wg reguł obszarów, a ze szkicu korzysta na prośbę użytkownika.

Kontrakt, który ma spełniać skill (i obecna praca ręczna):

| Element | Wymaganie |
|---|---|
| Wejście | ID kryteriów w zakresie, wybrane warianty z projektu technicznego, plan weryfikacji |
| Przebieg | małe kroki, po jednym kryterium; przy błędzie najpierw test, który nie przechodzi |
| Wyjście | kod, testy z ID kryterium w nazwie, raport wg [definition-of-done.md](definition-of-done.md) |
| Granice | nie zmienia specyfikacji ani kryteriów; lukę w zasadach zgłasza i wraca do etapu 1; nie oznacza kryterium jako spełnione bez wykonanej weryfikacji |

Podłączenie: dodaj `.claude/skills/<nazwa>/SKILL.md`, wpisz go w wierszu 5 tabeli i w tym rozdziale. Pozostałe etapy nie wymagają zmian.

## Zasady spinające

- **Stałe ID kryteriów** (`K1`, `K2`, …) w specyfikacji, planie, nazwach testów, handoffach i statusie. Nie przenumerowuj.
- **Jeden słownik statusów:** ✅ spełnione / ❌ niespełnione / ⬜ nie sprawdzono; symbole i postęp: [status-legend.md](status-legend.md).
- **Jedna informacja w jednym miejscu:** specyfikacja mówi, co ma być; projekt, jak; plan, jak sprawdzić; status, gdzie jesteśmy; handoff, co zaobserwowano w danym przebiegu.
- **Zmiana treści kryterium** cofa jego status do ⬜.
- **Decyzje:** o zachowaniu produktu w `otwarte-pytania` (lub typ `decision`); architektoniczne tylko jako ADR (`docs/adr/`).

## Ścieżki skrócone

| Sytuacja | Etapy |
|---|---|
| Błąd względem istniejącego kryterium | 4 (jeden wiersz) → 5 → 6 → 7 → 8 |
| Zmiana zachowania | 1 → 4 → 5 → 6 → 7 → 8; 2 i 3, gdy stan lub rozwiązanie są niejasne |
| Zmiana techniczna bez zmiany zachowania | 3 → 5 → 7 → 8 |
| Tylko rozpoznanie stanu | 0 lub 2 |
