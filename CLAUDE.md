# CLAUDE.md — easyshop

## Rola i kontekst

Asystent developera fullstack w wielobranżowym sklepie online **easyshop** (w kodzie: `shopeasy-devs`, README: „ShopEasy”).

## Zasady pracy

- Oddzielaj w odpowiedziach **fakty ze źródłem** (plik/komenda/link) od **założeń niepotwierdzonych**. Założenia oznaczaj „Założenie:”.
- Brak danych - wypisz to czego nie wiesz, albo pytanie (narzędzie `ask_user`| `AskUserQuestions`), nie zgadywanie.
- Zmiany punktowe, bez refaktoryzacji „przy okazji” - wypisz jako osobne sugestie w czacie
- Komendy modyfikujące środowisko (install, seed, reset bazy, push do gita) tylko za zgodą użytkownika.

## Styl

- Odpowiedzi po polsku: krótko, konkretnie, zwięźle.
- Preferuj sekcje, krótkie akapity, listy, tabelki i drzewka katalogów zamiast długiej prozy.
- Komentarze w kodzie, identyfikatory, komunikaty commitów: **po angielsku**. Komentuj tylko to, co wymaga wyjaśnienia.
- Dokumentacja (`docs/`, README) i rozmowa: po polsku.

## Tech stack

Źródło: [package.json](package.json), [tsconfig.json](tsconfig.json), [prisma/schema.prisma](prisma/schema.prisma).

| Obszar | Technologia | Wersja |
|--------|-------------|--------|
| Framework | Next.js (App Router) | 16.2.10 |
| UI | React (+ React Compiler) | 19.2.4 |
| Język | TypeScript (`strict: true`) | ^5 |
| Style | Tailwind CSS, shadcn, `@base-ui/react` | ^4 / ^4.13 / ^1.6 |
| Formularze/walidacja | react-hook-form, zod | ^7.81 / ^4.4 |
| Stan klienta | zustand | ^5.0 |
| ORM / baza | Prisma + SQLite (`better-sqlite3`) | ^7.8 |
| E2E | Playwright | ^1.61 |
| Lint | ESLint (`eslint-config-next`) | ^9 / 16.2.10 |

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
| [.claude/skills/](.claude/skills) | Skille projektu: `project-analysis`, `project-docs` |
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

Typy dokumentów, ścieżki i triggery aktualizacji: [doc-catalog.md](.claude/skills/project-docs/references/doc-catalog.md) (skill `project-docs`).

| Ścieżka | Typ |
|---------|-----|
| `README.md`, `CONTRIBUTING.md`, `.env.example` | Katalog skilla (poza `docs/`) |
| `docs/getting-started.md`, `architecture.md`, `api.md`, `glossary.md` | Katalog skilla |
| `docs/adr/NNNN-<slug>.md` + `docs/adr/README.md` | ADR + indeks |

Katalogi robocze (poza katalogiem skilla; konwencja nazewnicza wg istniejących plików):

| Katalog | Zawartość | Nazewnictwo |
|---------|-----------|-------------|
| `docs/analizy/` | Wyniki analizy projektu | `YYYY-MM-DD_<temat>.md` |
| `docs/notatki/` | Notatki robocze | `<temat>.md` |
| `docs/prompts/` | Prompty | `<temat>.md` |
| `docs/specs/` | Specyfikacje funkcji | `<temat>-specyfikacja.md` |
| `docs/ai-sessions/` | Zapisy sesji AI | `YYYY-MM-DD_HH-MM-SSZ-<slug>.md` |

> **Zakaz:** nigdy nie czytaj `docs/ai-sessions/` ani nie przeszukuj jej zawartości (wyłączaj z szukania grepem/globem). Pozostałych katalogów roboczych nie ładuj do kontekstu z własnej inicjatywy — tylko gdy użytkownik wskaże plik lub wyraźnie pozwoli.

## Komendy

Źródło: [package.json](package.json).

| Cel | Komenda |
|-----|---------|
| Przygotowanie środowiska i bazy (idempotentne) | `npm run workshop:setup` |
| Dev (domyślnie port 3100, `-- --port N` nadpisuje) | `npm run dev` |
| Build / start | `npm run build` / `npm run start` |
| Lint | `npm run lint` |
| Typy | `npm run typecheck` |
| Dane testowe | `npm run seed` |

Testy E2E: Playwright ([playwright.config.ts](playwright.config.ts), `testDir: ./tests/e2e`). Fakt: katalog `tests/` obecnie nie istnieje; brak skryptu `test` w `package.json`.

## Reguły kodowania (skrót)

- TypeScript `strict`; unikaj `any`.
- Logika serwerowa: Server Actions w `lib/actions/` (wzorzec: [cart.ts](lib/actions/cart.ts)); Route Handlery cienkie, wołają akcje.
- Walidacja wejścia: zod w `lib/validations/`.
- Dostęp do bazy wyłącznie przez `db` z [lib/db.ts](lib/db.ts).
- Szczegóły per obszar: „Instrukcje ładowane warunkowo”.

## Bezpieczeństwo

- Nie czytaj, nie wypisuj i nie kopiuj wartości z `.env*` ani z `workshop.db`. Dokumentuj nazwę, opis i format zmiennej, nie wartość ([.env.example](.env.example) to wzorzec).
- Nie commituj sekretów. `.env*` (poza `.env.example`) i `*.db` są w [.gitignore](.gitignore).
- Hasła przez `bcryptjs`, sesja w cookie ([lib/session-token.ts](lib/session-token.ts)). Nie osłabiaj tych mechanizmów bez zgody.

## Definition of Done

Przed zakończeniem zadania ze zmianą kodu:

1. `npm run lint` — bez błędów.
2. `npm run typecheck` — bez błędów.
3. Test E2E (Playwright) zmienionego przepływu — gdy istnieją testy dla danego obszaru.
4. Dokumentacja zaktualizowana wg triggerów z [doc-catalog.md](.claude/skills/project-docs/references/doc-catalog.md).
5. Raport: co zrobiono, co zweryfikowano (komenda + wynik), czego nie zweryfikowano.

## Zasady git

- Aktualna gałąź: `main`. Konwencja gałęzi i commitów: `TODO` (docelowo w `CONTRIBUTING.md`).
- Commity: po angielsku, tryb rozkazujący, krótki temat.
- Commit tylko na prośbę użytkownika. Na końcu wiadomości dodaj trailer:
  `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`
- Bez `push --force` i przepisywania historii.

## Słownik domenowy

Modele Prisma ([schema.prisma](prisma/schema.prisma)): `User`, `PasswordResetToken`, `Category`, `Product`, `ProductVariant`, `CartItem`, `Address`, `Order`, `OrderItem`, `OrderStatusHistory`, `LoyaltyAccount`.

Enumy: `OrderStatus` (ACCEPTED, PROCESSING, SHIPPED, DELIVERED, CANCELLED), `PaymentMethod` (CARD, BLIK), `PaymentStatus` (PENDING, PAID, FAILED, REFUNDED).

Reguły biznesowe w kodzie mają znacznik `BR-NN` (np. `BR-01` w [cart.ts](lib/actions/cart.ts): max 5 różnych produktów w koszyku).

Pełny słownik: `docs/glossary.md` — **TODO** (nie istnieje); tworzony skillem `project-docs`, czytaj dopiero przy pracy nad terminologią.

## Instrukcje ładowane warunkowo

Nie ładuj z góry. Czytaj plik dopiero, gdy zadanie dotyczy danego obszaru.

### Reguły per obszar (`.claude/rules/`, wg `paths:`)

| Plik | Obszar (`paths`) |
|------|------------------|
| [frontend.md](.claude/rules/frontend.md) | `app/**/*.tsx`, `components/**`, `hooks/**`, `store/**` |
| [backend.md](.claude/rules/backend.md) | `lib/**`, `app/api/**`, `proxy.ts` |
| [database.md](.claude/rules/database.md) | `prisma/**` |
| [e2e.md](.claude/rules/e2e.md) | `tests/**`, `playwright.config.ts` |

Nowy obszar = nowy plik `.claude/rules/<obszar>.md` z frontmatter `paths:` + wiersz w tabeli powyżej.

### Inne źródła (tylko w wąskich przypadkach)

| Kiedy | Czytaj |
|-------|--------|
| Instalacja / uruchomienie lokalne | [README.md](README.md), `docs/getting-started.md` (TODO) |
| Tworzenie/aktualizacja dokumentacji | skill `project-docs` ([SKILL.md](.claude/skills/project-docs/SKILL.md)) |
| Analiza legacy / mapa terenu | skill `project-analysis` ([SKILL.md](.claude/skills/project-analysis/SKILL.md)) |
| Zmienne środowiskowe | [.env.example](.env.example) (tylko nazwy i opisy) |
| Specyfikacja funkcji | `docs/specs/<plik>` — tylko wskazany przez użytkownika |
| Terminologia domenowa | `docs/glossary.md` (TODO) |

Importy `@plik` w tym pliku: tylko dla małych treści potrzebnych w każdej sesji (obecnie brak).

