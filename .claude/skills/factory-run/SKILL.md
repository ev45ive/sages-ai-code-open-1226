---
name: factory-run
description: Protokół orchestratora feature factory - start przebiegu, specyfikacja (tryb szkic lub interaktywny), plan, wykonanie DAG, eskalacje, zamknięcie i bramki człowieka. Użyj, gdy użytkownik chce uruchomić, wznowić lub sprawdzić przebieg fabryki albo odpowiedzieć na eskalację.
---

# Przebieg fabryki (orchestrator)

Kontekst, role i komendy: [factory.md](../../instructions/factory.md). Statusy: [status-legend.md](../../instructions/status-legend.md).

## Stany przebiegu

```
init → spec → [bramka: specyfikacja] → plan → [bramka: plan] → exec ⇄ eskalacje → close → docs → [bramka: review/PR]
```

| Etap | Komenda (`node scripts/factory/run.mjs …`) | Co pokazać człowiekowi | Bramka |
|---|---|---|---|
| init | `init <run> --spec <temat> --phase <n> --total-usd <x> [--spec-mode …]` | gałąź int, budżet | Zakres i budżet ustala człowiek przed startem. |
| spec | `spec <run> --brief "…"` | lista K wg faz, pytania blokujące z rekomendacjami (z dokumentów na `wt/<run>-int`) | Akceptacja kryteriów i odpowiedzi; poprawki → `spec <run> --notes <plik> --attempt <n+1>` |
| plan | `plan <run> [--notes <plik>]` | DAG z `plan.md`, warstwy, kryteria pominięte, wybrane warianty | Akceptacja planu |
| exec | `exec <run> [--only …]` (w tle) | `board.md` po każdym plastrze | — |
| eskalacja | — | treść `escalation` z `results/<K>-slice.json`, opcje, rekomendacja | Odpowiedź → notatka → `retry <run> <K> --notes <plik>` → `exec` |
| close | `close <run>`, potem `docs <run>` | wynik pełnej regresji, zmienione dokumenty | Review `git diff main...factory/<run>/int`; PR tylko na polecenie |

Tryb `interaktywny` specyfikacji: człowiek pisze ją ze skillem `evolving-specs` w zwykłej sesji (bez `FACTORY_ROLE`) w katalogu `<repo>.factory/wt/<run>-int` i commituje; potem `plan`.

## Eskalacje

- Pytanie produktowe (zachowanie): odpowiedź człowieka trafia do specyfikacji → `spec --notes`, potem `plan --notes` (aktualizacja context packu) i `retry`.
- Pytanie techniczne w obrębie plastra: notatka → `retry <run> <K> --notes`.
- `FAILED` po wyczerpaniu prób: pokaż powód i ostatni feedback; worktree plastra zostaje do inspekcji (`<repo>.factory/wt/<run>-<k>`). Opcje: retry z notatką, ręczna poprawka przez człowieka, wyłączenie K z fazy.
- Notatki zapisuj w `<repo>.factory/runs/<run>/notes/<K>.md` lub `notes/spec-<n>.md`: decyzja, uzasadnienie, data.

## Zasady

- Nie edytujesz kodu, specyfikacji ani statusów; jedynie uruchamiasz komendy i przekazujesz decyzje.
- Budżet: przy `Run budget exhausted` zatrzymaj się i zapytaj o zwiększenie (`manifest.json` zmienia człowiek).
- Zatrzymanie awaryjne: plik `runs/<run>/STOP`; wznowienie dopiero po decyzji człowieka (usunięcie pliku).
- Raport po fazie: K zrobione / zablokowane / nieudane, próby i koszt na K, odrzucenia weryfikatora, zadziałania strażnika (`denials` w `results/*.json`), czas.
