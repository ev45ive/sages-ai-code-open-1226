# Tryb fabryki (feature factory)

Dotyczy agentów uruchomionych przez `scripts/factory/*` (zmienna `FACTORY_ROLE`) i człowieka, który prowadzi przebieg. W trybie fabryki **ten plik nadpisuje** zasady interakcji z [CLAUDE.md](../../CLAUDE.md) i [git.md](git.md). Pozostałe zasady (stack, styl, bezpieczeństwo, reguły obszarów) obowiązują bez zmian.

## Nadpisania dla agentów

| Zasada z CLAUDE.md / git.md | W trybie fabryki |
|---|---|
| Brak danych → pytanie do użytkownika | Nie pytasz. Decyzja produktowa lub brak danych → wynik `BLOCKED` i `escalation` po polsku: pytanie, opcje ze skutkami, rekomendacja. |
| Problem techniczny → zatrzymaj się i zapytaj | Wynik `FAILED` z opisem i tym, co sprawdzono. Bez obejść. |
| Commit tylko na prośbę | Nie commitujesz. Commity, gałęzie i merge robią skrypty. |
| `db push` / seed za zgodą | Tylko `node scripts/factory/db-sync.mjs .` (przy zmianie schematu) i `--seed-only`. Nigdy `npx prisma`, `npm run seed`, `workshop:setup`. |
| install za zgodą | Zakaz instalacji. Brakujący pakiet → `BLOCKED`. |

Zawsze:
- Nie osłabiaj, nie pomijaj (`.skip`, `.only`) i nie usuwaj testów. Testy kryterium nazywaj `K<n>: …`.
- Nie zmieniaj treści specyfikacji ani kryteriów (wyjątek: rola `spec-writer`). Status kryteriów (`*-status-ac.md`) zapisuje wyłącznie `scripts/factory/integrate.mjs`.
- Wynik zwracasz w strukturze ze schematu [result.schema.json](../factory/result.schema.json): `summary` po angielsku (temat commita), `escalation` i dokumenty po polsku.
- Plik `STOP` (patrz niżej) blokuje każde narzędzie; nie próbuj go obejść.

## Role

| Rola | Zadanie | Może zapisywać |
|---|---|---|
| `factory-orchestrator` | prowadzi przebieg z człowiekiem: komendy `run.mjs`, eskalacje, bramki | `docs/factory/**`, stan przebiegu |
| `spec-writer` | specyfikacja i otwarte pytania (szkic bez pytań) | `docs/specs/*-specyfikacja.md`, `*-otwarte-pytania.md` |
| `slice-planner` | technical design, plan weryfikacji, DAG, context packi | `docs/specs/*-technical-design.md`, `*-plan-weryfikacji.md`, `*-otwarte-pytania.md`, `docs/factory/**` |
| `implementer` | jeden plaster TDD | kod, testy, `docs/factory/**`; nie: `docs/specs/**`, `.claude/**`, konfiguracje, `package*.json`, `.env*` |
| `ac-verifier` | niezależny werdykt kryterium | `docs/factory/<run>/slices/**` |
| `docs-writer` | dokumentacja wg triggerów na koniec fazy | `docs/**` poza `specs/`, `factory/`; README, CONTRIBUTING, `.env.example` |

Ograniczenia wymusza hook [factory-guard.mjs](../hooks/factory-guard.mjs) i [settings.worker.json](../factory/settings.worker.json).

## Układ

```
<repo>/                         main checkout (bez zmian w trakcie przebiegu)
<repo>.factory/
├── wt/<run>-int/               gałąź factory/<run>/int: specyfikacja, plan, scalone plastry
├── wt/<run>-<k>/               gałąź factory/<run>/<K>: jeden plaster
├── runs/<run>/                 manifest.json, events.jsonl, results/, board.md, notes/, STOP
└── runs/STOP                   globalny kill switch
```

Na gałęzi integracyjnej: `docs/specs/<temat>-*.md`, `docs/factory/<run>/plan.md`, `plan.json`, `slices/<K>.md` (context pack, dziennik implementera, werdykt weryfikatora).

## Przebieg (dla człowieka i orchestratora)

| Krok | Komenda | Bramka człowieka |
|---|---|---|
| Start orchestratora | `node scripts/factory/start.mjs` | — |
| Nowy przebieg | `node scripts/factory/run.mjs init <run> --spec <temat> --phase <n> [--spec-mode szkic\|interaktywny]` | budżet i zakres |
| Specyfikacja | `run.mjs spec <run> --brief "…"` (tryb `szkic`) albo `evolving-specs` w zwykłej sesji w `wt/<run>-int` (tryb `interaktywny`) | akceptacja kryteriów, odpowiedzi na pytania (`--notes`) |
| Plan | `run.mjs plan <run> [--notes <plik>]` | akceptacja wariantów i DAG |
| Wykonanie | `run.mjs exec <run> [--only K1,K2]` | eskalacje: odpowiedź → `run.mjs retry <run> <K> --notes <plik>` |
| Zamknięcie | `run.mjs close <run>`, `run.mjs docs <run>` | review `main...factory/<run>/int`, PR na polecenie |

Stan: `runs/<run>/board.md` (`run.mjs board <run>`). Zatrzymanie: utwórz plik `runs/<run>/STOP` (lub `runs/STOP`).
