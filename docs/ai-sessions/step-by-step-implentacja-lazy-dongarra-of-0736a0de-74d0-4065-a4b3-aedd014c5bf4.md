# Pilotaż Feature Factory: funkcja „Ulubione produkty”

## Kontekst

Obecny [workflow.md](../../../../Projects/sages-ai-code-open-1226/.claude/instructions/workflow.md) jest półautomatyczny: człowiek zatwierdza każdy plaster (`implementation`, tryb `plaster`). Cel pilotażu: sprawdzić „fabrykę”, czyli proces, który z zatwierdzonej specyfikacji sam planuje, implementuje (TDD), weryfikuje kryteria i robi regresję. Człowiek ma bramki tylko na wejściu (specyfikacja, plan) i na wyjściu (review diffu, PR), a w trakcie dostaje kolejkę eskalacji zamiast pytań.

Funkcja pilotażowa: **Ulubione produkty**, specyfikacja w 2 fazach:
- **Faza 1:** tylko zalogowany (model `Favorite`, przycisk serca na karcie i stronie produktu, lista `/account/favorites`, usuwanie).
- **Faza 2:** także gość (localStorage, scalenie po logowaniu, wzorem koszyka).

Decyzje użytkownika (z pytań):

| Temat | Decyzja |
|---|---|
| Specyfikacja | Teraz szkicuje ją agent i człowiek zatwierdza. Przy kolejnych specyfikacjach do wyboru tryb interaktywny (`spec_mode` w manifeście). |
| Izolacja | Worktree na plaster z własnym `.env`, bazą, seedem i portem; szybka instalacja (pnpm, ewentualnie junction) |
| Baza | `db push`, seed itd. dozwolone **tylko w worktree fabryki**, bez zgody na każde uruchomienie. W bazie głównego checkoutu bez zmian. |

## Architektura pilotażu

Zasada: **mechanikę robią deterministyczne skrypty, osąd agenci.**

```
Główna sesja (interaktywna): claude --agent factory-orchestrator   ← człowiek widzi tablicę i eskalacje
   │  Bash: node scripts/factory/<cmd>.mjs  (run_in_background, wynik JSON)
   ▼
scripts/factory/
  worktree.mjs   create | bootstrap | remove  → worktree + .env + port + install + setup (generate/push/seed)
  run-agent.mjs  <rola> <run> <plaster>       → claude -p --agent <rola> w cwd worktree, JSON wyniku, budżet
  gate.mjs       <run> <plaster>              → lint, typecheck, vitest, playwright (K-tag), integralność testów vs baseline
  integrate.mjs  <run> <plaster>              → merge --no-ff do factory/<run>, gate na worktree integracyjnym, revert przy porażce
  board.mjs      <run>                        → generuje board.md z results/*.json i events.jsonl
```

Rozmieszczenie (worktree **poza repo**, inaczej tsc, eslint i vitest głównego checkoutu zobaczą ich pliki):

```
C:/Projects/sages-ai-code-open-1226/              main checkout (port 3000, workshop.db bez zmian)
C:/Projects/sages-ai-code-open-1226.factory/
├── wt/<run>-int/          worktree integracyjny, gałąź factory/<run>, port 31x0
├── wt/<run>-<K>/          worktree plastra, gałąź factory/<run>/<K>, port 31xx
├── runs/<run>/manifest.json, ports.json, events.jsonl, results/<K>-<rola>.json, board.md, STOP (kill switch)
```

Wiedza commitowana (przechodzi przez merge): `docs/specs/ulubione-*.md`, `docs/factory/<run>/slices/<K>.md` (handoff plastra, unikalny plik na K, więc bez konfliktów), `docs/factory/<run>/report.md`.
**Jeden pisarz:** `status-ac` aktualizuje tylko orchestrator w worktree integracyjnym po merge'u, na podstawie werdyktu weryfikatora.

### Agenci (`.claude/agents/`)

| Agent | Odpowiedzialność | Narzędzia / zakaz | Skille |
|---|---|---|---|
| `factory-orchestrator` | manifest, kolejność DAG, wywołania skryptów, eskalacje, status-ac | Read, Glob, Grep, Bash(`node scripts/factory/*`, `git log/diff/status`), Write tylko w `.factory/runs` i `docs/factory`; bez Edit kodu | `factory-run` |
| `spec-writer` | szkic specyfikacji (2 fazy), otwarte pytania; tryb `szkic` bez pytań | Read, Glob, Grep, Write `docs/specs/**` | `evolving-specs` |
| `slice-planner` | technical-design, plan weryfikacji, DAG plastrów i context packi | read-only kodu, Write `docs/specs/**`, `docs/factory/**` | `slice-planning`, `evolving-specs` |
| `implementer` | jeden plaster RED→GREEN→REFACTOR, commit `K<n>: …` | Edit/Write kodu i testów, Bash (lint, typecheck, vitest, playwright, git add/commit); zakaz edycji specyfikacji i status-ac | `implementation` (`tryb=fabryka`) |
| `ac-verifier` | niezależny werdykt K: trafność testu, mutacja (cofnij fix → test pada), E2E | Read, Bash (testy, `git stash`); Write tylko `docs/factory/**/slices/*.md`; zakaz Edit kodu | `ac-verification` |
| `reviewer` | diff względem `.claude/rules/*`, CLAUDE.md, wycieków poza zakres | read-only | — |
| `docs-writer` | dokumentacja wg triggerów (schemat → glossary/architecture) na końcu fazy | Edit `docs/**`, README | `project-docs` |

Workery uruchamia `run-agent.mjs`: `claude -p --agent <rola> --settings .claude/factory/settings.worker.json --permission-mode dontAsk --output-format json --json-schema <schemat wyniku> --max-budget-usd <limit> -n factory-<run>-<K>-<rola>`, env `FACTORY_ROLE=<rola>`, cwd = worktree.

Schemat wyniku (wymuszony `--json-schema`): `{ result: GREEN|BLOCKED|FAILED|PASS|REJECT, k, commit, evidence, new_failures[], escalation }`.

### Bezpieczniki
- `settings.worker.json`: allow-lista komend; deny `git push`, `npm install`, `npx prisma * --force-reset`, `rm -rf`. W `dontAsk` wszystko spoza listy jest odrzucane.
- `.claude/hooks/factory-guard.mjs` (PreToolUse, decyzja po `FACTORY_ROLE`): ochrona ścieżek per rola, `.skip(`/`.only(`/usuwanie testów `K<n>`, edycja specyfikacji, plik `STOP`, a dla `db push` i `seed` warunek, że cwd jest pod `*.factory/wt/`.
- Budżety: `--max-budget-usd` per wywołanie i suma per run (w manifeście), maks. 2 próby poprawki na plaster, potem BLOCKED i eskalacja.
- Stop-the-line: test, który przechodził w baseline i zaczął padać, blokuje kolejne merge'e.

## Kroki (każdy z weryfikacją; nie przechodzimy dalej bez zielonej weryfikacji)

Gałąź robocza infrastruktury: `chore/feature-factory-pilot`.

### Krok 0: Baseline
- Na `main`: `npm run lint`, `npm run typecheck`, `npm test` (ścieżka `C:\`), `npx playwright test` → zapis do `.factory/runs/_baseline.md`.
- **Weryfikacja:** znany stan wyjściowy (lista istniejących błędów, żeby nie przypisać ich fabryce).

### Krok 1: Parametryzacja portu i trybu headless (zmiana techniczna bez zmiany zachowania)
- [scripts/dev.mjs](scripts/dev.mjs): port z `PORT` (domyślnie 3000).
- [playwright.config.ts](playwright.config.ts): `baseURL`/`webServer.url` z `PORT`, `headless` z `E2E_HEADLESS` (domyślnie obecne wartości).
- **Weryfikacja:** bez zmiennych zachowanie i wynik E2E jak w baseline. Z `PORT=3101` dev działa równolegle z :3000, a `npx playwright test tests/e2e/header.spec.ts` trafia w :3101 (sprawdzenie w logu serwera, że to właściwy proces).

### Krok 2: Spike bootstrapu worktree (`scripts/factory/worktree.mjs`)
- `create`: `git worktree add <factory>/wt/<name> -b <branch> <base>`, przydział portu (`ports.json`), generowany `.env` (z `.env.example`, losowy `SESSION_SECRET`, `WORKSHOP_MODE=true`, `DATABASE_URL=file:./workshop.db`, `PORT`).
- `bootstrap`: instalacja zależności, potem `node scripts/workshop-setup.mjs` w worktree (generate, push, seed są już idempotentne).
- Porównać 3 warianty instalacji: **pnpm** (`pnpm import` + `pnpm install --frozen-lockfile`, `pnpm-lock.yaml` w `.git/info/exclude`), **npm ci** (fallback), **junction `node_modules`** (tylko dla plastrów bez zmiany schematu).
- Guard: odmowa, gdy cel to główny checkout albo ścieżka spoza `*.factory/wt/`.
- **Weryfikacja (kryteria spike'a):**
  1. dwa worktree + main działają równolegle na 3 portach, każdy z własną bazą;
  2. `prisma generate` po zmianie schematu w worktree nie zmienia klienta w main ani w drugim worktree (testy main zielone, hash `node_modules/.prisma/client` w main bez zmian) — kluczowe ryzyko pnpm (hardlinki ze store) i junction;
  3. czas bootstrapu zmierzony;
  4. `remove` sprząta worktree, gałąź i port.
  Wybrany wariant zapisany jako ADR (`project-docs`).

### Krok 3: Guardy i ustawienia workerów
- `.claude/factory/settings.worker.json`, `.claude/hooks/factory-guard.mjs`, rejestracja hooka w [settings.json](.claude/settings.json) (działa tylko przy ustawionym `FACTORY_ROLE`, więc sesje ludzi bez zmian).
- **Weryfikacja:** testy hooka przez `node --test` (bez nowych zależności) na przykładowych wejściach JSON: implementer edytujący specyfikację → blokada, `.skip(` → blokada, `STOP` → blokada wszystkiego, `db push` w main → blokada, `db push` w worktree → przepuszczone, brak `FACTORY_ROLE` → przepuszczone.

### Krok 4: Skrypty uruchomieniowe (`run-agent`, `gate`, `integrate`, `board`)
- `gate.mjs`: lint, typecheck, vitest, playwright `--grep "K<n>:"`; porównanie z baseline po konkretnych błędach; diff-check integralności (usunięte lub osłabione testy, zmiany w `docs/specs/*-specyfikacja.md`).
- **Weryfikacja:** test dymny z agentem `factory-smoke` (haiku, budżet 0,2 USD): w worktree dopisuje plik, commituje i zwraca JSON wg schematu. Sprawdzamy: wynik w `results/`, zdarzenie w `events.jsonl`, wiersz w `board.md`, zadziałanie limitu budżetu i działający `STOP`. `gate` na celowo zepsutej zmianie (dodany `.skip`) → FAIL.

### Krok 5: Agenci, skille, reguły trybu fabryki
- `.claude/agents/*.md` (7 ról z tabeli) i nowe skille:
  - `factory-run`: protokół orchestratora, stany plastra `⬜ 🔄 👀 ✅ ⏸️ ❌` wg [status-legend.md](.claude/instructions/status-legend.md), format eskalacji, limity;
  - `slice-planning`: DAG, warstwa testu, ślad plików, context pack;
  - `ac-verification`: macierz K↔test↔asercja, mutacja, dowód.
- [implementation/SKILL.md](.claude/skills/implementation/SKILL.md): `tryb=fabryka` (bez pytań; warunki stopu → BLOCKED + eskalacja; dziennik w `docs/factory/<run>/slices/<K>.md`).
- Nowy `.claude/instructions/factory.md`: wyjątki od CLAUDE.md w trybie fabryki (eskalacja zamiast pytania, commity na `factory/*`, push/seed tylko w worktree). Plus wiersz w tabeli [CLAUDE.md](CLAUDE.md) i katalog `docs/factory/` w [docs.md](.claude/instructions/docs.md).
- **Weryfikacja:** `claude agents` wyświetla 7 agentów (bez ostrzeżeń w `--debug`). Na każdą rolę jeden przebieg `-p` na syntetycznym wejściu z niskim budżetem: zwraca poprawny JSON i nie wychodzi poza swoje ścieżki (sprawdzenie w `git diff` worktree).
- **Bramka człowieka:** commit infrastruktury (worktree widzą tylko zacommitowane `.claude/` i `scripts/`), na Twoje polecenie.

### Krok 6: Specyfikacja ulubionych (`spec_mode=szkic`)
- Orchestrator uruchamia `spec-writer`, który tworzy `docs/specs/ulubione-specyfikacja.md` (Faza 1 i Faza 2 jako osobne zakresy kryteriów `K1…`) oraz `ulubione-otwarte-pytania.md`.
- **Bramka człowieka (produkt):** akceptacja kryteriów i odpowiedzi na pytania blokujące. Specyfikacja dostaje status „uzgodniona”.

### Krok 7: Plan fazy 1
- `slice-planner`: `ulubione-technical-design.md` (model `Favorite` wzorem `CartItem` z `@@unique([userId, productId])`, akcje `lib/actions/favorites.ts` wzorem [lib/actions/cart.ts](lib/actions/cart.ts), `getSessionUser()` z [lib/session.ts](lib/session.ts), link w nawigacji [app/(shop)/account/layout.tsx](app/(shop)/account/layout.tsx), przycisk w [ProductCard.tsx](components/products/ProductCard.tsx) i [products/[slug]/page.tsx](app/(shop)/products/[slug]/page.tsx), `aria-label` i `aria-pressed`, aktualizacja [prisma/seed.ts](prisma/seed.ts) w kolejności usuwania), `ulubione-plan-weryfikacji.md` (integration dla akcji wzorem [merge-guest-cart.test.ts](tests/integration/merge-guest-cart.test.ts); E2E z page objectem wg [e2e.md](.claude/rules/e2e.md)), DAG w `docs/factory/<run>/plan.md`.
- **Bramka człowieka (dev):** akceptacja wariantów i DAG-u.

### Krok 8: Wykonanie fazy 1 (sekwencyjnie)
Pętla na każdy węzeł DAG: `worktree create+bootstrap` → `implementer` → `gate` → `ac-verifier` → `reviewer` → (REJECT: implementer wznowiony przez `--resume`, maks. 2 razy) → `integrate` → status-ac → `worktree remove`.
- Pierwszy plaster w **trybie cienia**: orchestrator zatrzymuje się po każdym etapie i pokazuje Ci wynik. Kolejne autonomicznie.
- **Weryfikacja:** każde K ma ✅ z dowodem albo BLOCKED z eskalacją. `git log factory/<run>` ma jeden commit na K. Gate na worktree integracyjnym jest zielony.

### Krok 9: Regresja i zamknięcie fazy 1
- Pełny `npx playwright test` i `npm test` w worktree integracyjnym; stop-the-line i bisect po commitach K przy spadku. Potem `docs-writer` i `report.md` (metryki).
- **Bramka człowieka:** review diffu `main...factory/<run>`; PR lub merge tylko na Twoje polecenie.

### Krok 10: Faza 2 (gość), **równolegle**
- Plan fazy 2 (krok 7), potem wykonanie z **2 workerami naraz** na niezależnych węzłach DAG. To test izolacji portów i baz oraz scalania.
- **Weryfikacja:** jak w krokach 8–9, plus brak kolizji: porty, bazy i logi serwerów przypisane do właściwych worktree.

### Krok 11: Retrospektywa
- Metryki z `events.jsonl` i `results/`: K zakończone i zablokowane, liczba prób na K, koszt i czas na K, **escape rate** (K z ✅ od fabryki, które Ty odrzuciłeś w review), liczba zadziałań guardów.
- Aktualizacja [workflow.md](.claude/instructions/workflow.md): podłączenie etapu 5 i ścieżka „fabryka”; decyzja o poziomie autonomii L3.

## Pliki krytyczne

- Nowe: `scripts/factory/{worktree,run-agent,gate,integrate,board}.mjs`, `.claude/agents/*.md`, `.claude/skills/{factory-run,slice-planning,ac-verification}/SKILL.md`, `.claude/factory/settings.worker.json`, `.claude/hooks/factory-guard.mjs`, `.claude/instructions/factory.md`.
- Zmieniane: [scripts/dev.mjs](scripts/dev.mjs), [playwright.config.ts](playwright.config.ts), [.claude/settings.json](.claude/settings.json), [implementation/SKILL.md](.claude/skills/implementation/SKILL.md), [CLAUDE.md](CLAUDE.md), [docs.md](.claude/instructions/docs.md), [.gitignore](.gitignore) (opcjonalnie).
- Funkcja (tworzy ją fabryka, nie my): `prisma/schema.prisma`, `prisma/seed.ts`, `lib/actions/favorites.ts`, `components/products/*`, `app/(shop)/account/favorites/page.tsx`, `tests/integration/favorites*.test.ts`, `tests/e2e/favorites*.spec.ts`.

## Ryzyka do potwierdzenia w trakcie

- pnpm + `prisma-client-js` + hardlinki ze store (krok 2, kryterium 2); fallback `npm ci`.
- `reuseExistingServer: true` przy złym porcie testuje cudzy serwer; po kroku 1 port zawsze jawny.
- `claude --help` nie pokazuje `--max-turns`, więc limit tur ustawiamy przez `maxTurns` w agencie, a koszt przez `--max-budget-usd` (flaga istnieje w 2.1.334).
- Hooki z frontmattera agentów nie działają w `-p` (brak workspace trust), dlatego guard siedzi w `settings.json`.
