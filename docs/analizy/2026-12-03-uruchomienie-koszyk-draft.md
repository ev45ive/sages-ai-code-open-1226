# Analiza: Uruchomienie lokalne i działanie koszyka (uruchomienie)

Źródło metodyki: [przewodnik-po-analizie.md](../notatki/przewodnik-po-analizie.md)

## Zakres

- **Metoda:** Uruchomienie lokalne (`uruchomienie`)
- **Zakres:** pełny (całe repozytorium), z naciskiem na obserwację koszyka w działającej aplikacji
- **Tryb:** wyłącznie odczyt (uruchomienie komend tylko za zgodą użytkownika)
- **Narzędzia:** przeglądarka (+ view, grep, glob do odczytu konfiguracji)
- **Źródła:** README, skrypty setup/dev

## Kroki i postęp

Legenda: ⬜ do zrobienia · 🔄 w trakcie · ✅ zrobione · ⏸️ wstrzymane · ❌ nie udało się

| # | Krok | Status |
|---|------|--------|
| 0 | Ustalenie metody i zakresu z użytkownikiem | ✅ |
| 1 | Odczyt skryptów z `package.json` i `scripts/` oraz ich znaczenie | ✅ |
| 2 | Zebranie odczytów `process.env` i zestawienie z `.env.example` | ⬜ |
| 3 | Porównanie wymaganych zmiennych z dokumentacją (README) | ⬜ |
| 4 | (Za zgodą) `typecheck` / `lint` | ⬜ |
| 5 | (Za zgodą) Uruchomienie aplikacji i obserwacja koszyka w przeglądarce | ⏸️ |
| 6 | Wnioski, ryzyka i otwarte pytania | ⬜ |
| 7 | Kolejny krok lub zakończenie | ⬜ |

## Mapa / wyniki

### Skrypty (krok 1)

| Skrypt | Plik | Znaczenie |
|--------|------|-----------|
| `dev` | [package.json](../../package.json) : 6 | `node scripts/dev.mjs` – wrapper na `next dev` (127.0.0.1:3100, lock w `.workshop/server.json`) |
| `workshop:setup` | [package.json](../../package.json) : 11 | idempotentny setup: `.env`, `prisma generate`, `db push`, seed |
| `seed` | [package.json](../../package.json) : 9 | `tsx prisma/seed.ts` – czyści tabele i ładuje dane testowe |
| `typecheck` | [package.json](../../package.json) : 12 | `tsc --noEmit` |
| `lint` | [package.json](../../package.json) : 8 | `eslint` |
| `build` / `start` | [package.json](../../package.json) : 7, 8 | `next build` / `next start` |

## Źródła użyte

Format: ścieżka : numer linii, nazwa zasobu / narzędzia.

- [package.json](../../package.json) : 5–13 — skrypty npm
- [scripts/dev.mjs](../../scripts/dev.mjs) : 9–20 — guard WORKSHOP_MODE/DATABASE_URL, lock serwera, port 3100
- [scripts/workshop-setup.mjs](../../scripts/workshop-setup.mjs) : 1–90 — setup idempotentny ze stanem w `.workshop/state.json`
- [README.md](../../README.md) : 5–38 — instrukcja uruchomienia
- glob (`package.json`, `README*`, `.env*`, `scripts/**`, `docs/**`)

## Wnioski

- `npm run dev` rzuca błąd, jeśli `.env` nie ma `WORKSHOP_MODE=true` i `DATABASE_URL=file:./workshop.db` ([scripts/dev.mjs](../../scripts/dev.mjs) : 9) – bez `workshop:setup` nie wystartuje.
- Domyślny port to 3100, a README zaleca `--port 3000` ([scripts/dev.mjs](../../scripts/dev.mjs) : 20, [README.md](../../README.md) : 27–31).
- Seed czyści tabele ([README.md](../../README.md) : 49) – ponowne uruchomienie kasuje m.in. dane koszyka.
- Lock `.workshop/server.json` blokuje drugi serwer; po twardym zabiciu procesu może zostać nieaktualny, choć sprawdzany jest PID ([scripts/dev.mjs](../../scripts/dev.mjs) : 13–17).
- README opisuje weryfikację tylko do logowania; **brak opisu ścieżki koszyka** ([README.md](../../README.md) : 33–41).
- (krok 5) Serwer dev startuje poprawnie na `http://127.0.0.1:3000` (`npm run dev -- --port 3000`, „Ready in 1965ms”), strona główna zwraca 200 i pokazuje 8 polecanych produktów z przyciskami „Dodaj do koszyka”.
- (krok 5) Jako gość: kliknięcie „Dodaj do koszyka” (Donica TerraForm L) na `/`, a następnie wejście na `/cart` pokazało „Twój koszyk jest pusty”. Nagłówek nie pokazał licznika ani komunikatu po kliknięciu. Przyczyna niepotwierdzona (nawigacja przez `navigatePage` = pełne przeładowanie, więc możliwy brak persystencji stanu; albo dodanie wymaga logowania; albo błąd).
- (krok 5) Wnioski stąd wymagają potwierdzenia w kodzie – użytkownik odmówił przeszukania `src/`, więc krok jest wstrzymany.

## Otwarte pytania

- Gdzie w kodzie jest koszyk (zustand? baza? server actions)? Wymaga analizy `przeplywy` (użytkownik/kod).
- Czy w `docs/specs/koszyk-v2-specyfikacja.md` opisano oczekiwane zachowanie koszyka (do porównania w kroku 5)?
- Dlaczego koszyk gościa jest pusty po dodaniu produktu i przejściu na `/cart`? Test: dodać produkt po zalogowaniu (`test@shopeasy.pl`) lub przejść do `/cart` linkiem bez przeładowania; albo odczyt kodu koszyka (użytkownik / kod).

## Zakończenie

Status: ⬜ (uzupełnij w kroku 6).
