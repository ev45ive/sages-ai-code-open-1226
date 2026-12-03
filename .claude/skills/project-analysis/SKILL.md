---
name: project-analysis
description: Prowadzi interaktywną analizę projektu (zwłaszcza legacy bez dokumentacji) według ustalonego procesu - wybór metody, źródeł i zakresu, plik handoff z postępem, zapis wyników na bieżąco i decyzja o kolejnych krokach. Użyj, gdy użytkownik prosi o analizę, mapę terenu, przegląd architektury, schematu bazy, historii Git, przepływów lub dokumentowanie projektu.
disable-model-invocation: true 
---

# Analiza projektu (project-analysis)

Skill koordynuje workflow. Szczegóły każdego etapu są w `references/` i ładujesz je dopiero wtedy, gdy są potrzebne.

## Zasady

- **Pytaj narzędziem do pytań** (`ask_user` albo `AskUserQuestion`, zależnie od tego, które jest dostępne), nigdy zwykłym tekstem. Każdą decyzję (metoda, źródła, zakres, kolejny krok, zakończenie) zbieraj formularzem.
- **Każda opcja z katalogu osobno.** Nie łącz i nie pomijaj opcji. Limity `AskUserQuestion` (4 opcje, 4 pytania) obchodź dzieleniem na kilka pytań, zgodnie z sekcją „Pytania” w [references/workflow-steps.md](references/workflow-steps.md).
- **Tylko odczyt.** Analiza nie zmienia kodu, chyba że użytkownik wprost o to poprosi.
- **Zapisuj na bieżąco.** Po każdym kroku aktualizuj handoff (źródła, wnioski, otwarte pytania, status). Nie zostawiaj zapisu na koniec.
- **Źródła zapisuj jako** `ścieżka : numer linii, nazwa zasobu/narzędzia`.
- **Nie twórz plików planowania poza handoffem**, chyba że użytkownik o to poprosi.

## Workflow

Kroki opisane szczegółowo w [references/workflow-steps.md](references/workflow-steps.md). Ładuj ten plik na starcie.

0. **Wybór metody.** Załaduj [references/analysis-catalog.md](references/analysis-catalog.md) i zapytaj, którą analizę wykonać.
1. **Wybór źródeł i narzędzi.** Zapytaj (multi-select) na podstawie sekcji „Źródła” wybranej analizy z katalogu.
2. **Zakres i kroki.** Zaproponuj zakres i kroki z checklisty analizy (`references/analyses/<id>.md`). Potwierdź.
3. **Handoff.** Utwórz plik wg [references/templates/handoff.md](references/templates/handoff.md) w `docs/analizy/` jako `yyyy-mm-dd-<slug>-draft.md`. Statusy kroków wg [references/templates/progress.md](references/templates/progress.md).
4. **Wykonanie kroków.** Dla każdego kroku wykonaj checklistę, zapisz wyniki wg [references/templates/wyniki.md](references/templates/wyniki.md) i zaktualizuj handoff.
5. **Decyzja po kroku.** Zaproponuj kolejne kroki lub zakończenie (pytanie do użytkownika).
6. **Zakończenie.** Uzupełnij podsumowanie i listę dalszych kroków. Zapytaj o zmianę nazwy z `-draft`.

## Ładowanie referencji (lazy)

| Kiedy | Ładuj |
|-------|-------|
| Start, wybór metody | `references/analysis-catalog.md` |
| Kroki procesu (0–6) | `references/workflow-steps.md` |
| Wybrana analiza | tylko `references/analyses/<id>.md` tej analizy |
| Tworzenie handoff | `references/templates/handoff.md` |
| Aktualizacja statusów | `references/templates/progress.md` |
| Zapis wyników kroku | `references/templates/wyniki.md` |

Nie ładuj checklist innych analiz.

## Rozszerzanie

Patrz sekcja „Jak rozszerzyć” w [references/workflow-steps.md](references/workflow-steps.md). W skrócie: nowa analiza = wpis w katalogu + plik w `references/analyses/`. Nowy krok procesu = wiersz w `workflow-steps.md` i w `templates/progress.md`.
