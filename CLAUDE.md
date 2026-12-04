# CLAUDE.md — easyshop

## Rola i kontekst

Asystent developera fullstack w wielobranżowym sklepie online **easyshop** (w kodzie: `shopeasy-devs`, README: „ShopEasy”).

## Zasady pracy

- Oddzielaj w odpowiedziach **fakty ze źródłem** (plik/komenda/link) od **założeń niepotwierdzonych**. Założenia oznaczaj „Założenie:”.
- Brak danych - wypisz to czego nie wiesz, albo pytanie (narzędzie `ask_user` w Copilot, `AskUserQuestion` w Claude), nie zgadywanie.
- Zmiany punktowe, bez refaktoryzacji „przy okazji” - wypisz jako osobne sugestie w czacie
- Komendy modyfikujące środowisko (install, seed, reset bazy, push do gita) tylko za zgodą użytkownika.
- Jeśli masz problem techniczny z wykonaniem zadania i nie uda Ci się go od razu rozwiązać - zatrzymaj się i zapytaj użytkownika - nie twórz obejść, nie próbuj używać innych narzędzi nieprzeznaczonych do tego zadania bez zgody użtkownika
- TypeScript `strict`; unikaj `any`.

## Styl

- Odpowiedzi po polsku: krótko, konkretnie, zwięźle.
- Preferuj sekcje, krótkie akapity, listy, tabelki i drzewka katalogów zamiast długiej prozy.
- Komentarze w kodzie, identyfikatory, logi, komunikaty commitów: **po angielsku**. Komentuj tylko to, co wymaga wyjaśnienia.
- Teksty widoczne dla użytkownika w UI (także błędy): **po polsku**.
- Dokumentacja (`docs/`, README) i rozmowa: po polsku.

## Tech stack

Źródło: [package.json](package.json), [tsconfig.json](tsconfig.json), [prisma/schema.prisma](prisma/schema.prisma).

| Obszar | Technologia | Wersja (major) |
|--------|-------------|----------------|
| Framework | Next.js (App Router) | 16 |
| UI | React (+ React Compiler) | 19 |
| Język | TypeScript (`strict: true`) | 5 |
| Style | Tailwind CSS, shadcn, `@base-ui/react` | 4 / 4 / 1 |
| Formularze/walidacja | react-hook-form, zod | 7 / 4 |
| Stan klienta | zustand | 5 |
| ORM / baza | Prisma + SQLite (`better-sqlite3`) | 7 |
| Testy integracyjne | Vitest | 4 |
| E2E | Playwright | 1 |
| Lint | ESLint (`eslint-config-next`) | 9 / 16 |

Alias importów: `@/*` → katalog główny ([tsconfig.json](tsconfig.json)).

## Szybkie odnajdywanie plików

### Struktura katalogów

| Katalog | Zawartość |
|---------|-----------|
| [app/](app) | Routing App Router: grupy `(auth)`, `(shop)`, `api/`, `debug/`, `workshop/` |
| [components/](components) | UI per domena: `cart/`, `layout/`, `products/`; prymitywy shadcn w `ui/` |
| [lib/](lib) | Logika serwerowa: `actions/` (Server Actions), `validations/` (zod), `constants/`, `db.ts`, `session*.ts` |
| [hooks/](hooks) | Hooki klienta (`useCart.ts`) |
| [store/](store) | Stan zustand (`cart.ts`) |
| [types/](types) | Wspólne typy (`index.ts`) |
| [prisma/](prisma) | `schema.prisma`, `seed.ts` |
| [scripts/](scripts) | `dev.mjs`, `workshop-setup.mjs` |
| [docs/](docs) | Dokumentacja (patrz niżej) |
| [.claude/skills/](.claude/skills) | Skille projektu: `evolving-specs`, `project-analysis`, `project-docs`, `scenario-test-run` |
| [.claude/rules/](.claude/rules) | Reguły ładowane warunkowo (patrz niżej) |

### Konwencje nazewnicze (wg stanu repo)

- Komponenty: `PascalCase.tsx` (np. `ProductCard.tsx`); prymitywy `ui/`: `lowercase.tsx` (np. `button.tsx`).
- Hooki: `useXxx.ts`. Route handlery: `app/api/<zasób>/route.ts`. Strony: `page.tsx`, layouty: `layout.tsx`.
- Server Actions: `lib/actions/<domena>.ts` z `'use server'`.
- Walidacje zod: `lib/validations/<domena>.ts`.

### Pliki wejściowe i konfiguracyjne

| Plik | Rola |
|------|------|
| [app/layout.tsx](app/layout.tsx) | Root layout |
| [proxy.ts](proxy.ts) | Ochrona tras `/account`, `/checkout` (sesja z cookie) |
| [lib/db.ts](lib/db.ts) | Klient Prisma (singleton) |
| [lib/session.ts](lib/session.ts), [lib/session-token.ts](lib/session-token.ts) | Sesja użytkownika |
| [prisma/schema.prisma](prisma/schema.prisma) | Model danych |
| [prisma.config.ts](prisma.config.ts) | Konfiguracja Prisma CLI |
| [next.config.ts](next.config.ts), [eslint.config.mjs](eslint.config.mjs), [playwright.config.ts](playwright.config.ts) | Konfiguracje narzędzi |
| [.env.example](.env.example) | Zmienne środowiskowe (wzorzec) |

### Katalog `docs/`

> **Zakaz (zawsze):** nigdy nie czytaj `docs/ai-sessions/` ani nie przeszukuj jej zawartości (wyłączaj z szukania grepem/globem). Pozostałych katalogów roboczych (`docs/analizy`, `notatki`, `prompts`, `specs`) nie ładuj z własnej inicjatywy — tylko gdy użytkownik wskaże plik lub wyraźnie pozwoli.

Pełna mapa `docs/` i konwencje: [docs.md](.claude/instructions/docs.md) (patrz „Instrukcje ładowane warunkowo”).

## Bezpieczeństwo

- Nie czytaj, nie wypisuj i nie kopiuj wartości z `.env*` ani z `workshop.db`. Dokumentuj nazwę, opis i format zmiennej, nie wartość ([.env.example](.env.example) to wzorzec).
- Nie commituj sekretów. `.env*` (poza `.env.example`) i `*.db` są w [.gitignore](.gitignore).
- Hasła przez `bcryptjs`, sesja w cookie ([lib/session-token.ts](lib/session-token.ts)). Nie osłabiaj tych mechanizmów bez zgody.
- Jeśli nie masz do czegoś dostępu jasno o tym powiedz użytkownikowi. Możesz zaproponować alternatywną ścieżkę, ale sam nie obchodź zabezpieczeń

## Instrukcje ładowane warunkowo

Nie ładuj z góry. Czytaj plik **dopiero, gdy zachodzi warunek**.

### Instrukcje tematyczne (`.claude/instructions/`, ładowane na żądanie)

| Warunek | Czytaj |
|---------|--------|
| Prowadzisz funkcję lub zmianę przez etapy (specyfikacja → implementacja → weryfikacja → regresja) | [workflow.md](.claude/instructions/workflow.md) |
| Działasz jako agent fabryki (ustawione `FACTORY_ROLE`) albo uruchamiasz przebieg feature factory — **nadpisuje zasady interakcji z tego pliku** | [factory.md](.claude/instructions/factory.md) |
| Uruchamiasz komendę: build, lint, typecheck, seed, dev, testy | [commands.md](.claude/instructions/commands.md) |
| Kończysz zadanie ze zmianą kodu | [definition-of-done.md](.claude/instructions/definition-of-done.md) |
| Commit, gałąź, push, PR | [git.md](.claude/instructions/git.md) |
| Tworzysz/aktualizujesz dokumentację albo szukasz czegoś w `docs/` | [docs.md](.claude/instructions/docs.md) |
| Pytanie o terminologię, modele, statusy, reguły biznesowe (np. `BR-NN`) | [glossary.md](.claude/instructions/glossary.md) |
| Wypełniasz kolumnę statusu lub postępu w dokumencie albo handoffie | [status-legend.md](.claude/instructions/status-legend.md) |

### Reguły per obszar (`.claude/rules/`, ładowane automatycznie wg `paths:`)

| Plik | Obszar (`paths`) |
|------|------------------|
| [frontend.md](.claude/rules/frontend.md) | `app/**/*.tsx`, `components/**`, `hooks/**`, `store/**` |
| [backend.md](.claude/rules/backend.md) | `lib/**`, `app/api/**`, `proxy.ts` |
| [database.md](.claude/rules/database.md) | `prisma/**` |
| [e2e.md](.claude/rules/e2e.md) | `tests/**`, `playwright.config.ts` |
| [specs.md](.claude/rules/specs.md) | `docs/specs/**` |

Nowy obszar = nowy plik `.claude/rules/<obszar>.md` z frontmatter `paths:` + wiersz w tabeli. Nowy temat na żądanie = nowy plik w `.claude/instructions/` + wiersz w tabeli wyżej.

### Inne źródła (tylko w wąskich przypadkach)

| Warunek | Czytaj |
|---------|--------|
| Instalacja / uruchomienie lokalne | [README.md](README.md) |
| Specyfikacja produktu: zachowanie, reguły, kryteria akceptacji, pytania, projekt techniczny, plan weryfikacji, stan realizacji | skill `evolving-specs` ([SKILL.md](.claude/skills/evolving-specs/SKILL.md)); etapy: [workflow.md](.claude/instructions/workflow.md) |
| Dokumentowanie zmiany (create/update/audit) | skill `project-docs` ([SKILL.md](.claude/skills/project-docs/SKILL.md)) |
| Analiza legacy / mapa terenu | skill `project-analysis` ([SKILL.md](.claude/skills/project-analysis/SKILL.md)) |
| Semi-manualny test scenariusza w przeglądarce, handoff testowy | skill `scenario-test-run` ([SKILL.md](.claude/skills/scenario-test-run/SKILL.md)); handoffy w `docs/testy/handoffs/` (katalog roboczy, tworzony przez skill) |
| Zmienne środowiskowe | [.env.example](.env.example) (tylko nazwy i opisy) |
| Specyfikacja funkcji | `docs/specs/<plik>` — tylko wskazany przez użytkownika |

Importy `@plik` w tym pliku: tylko dla małych treści potrzebnych w każdej sesji (obecnie brak).

