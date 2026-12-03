# sages-ai-code-open-1226

ShopEasy — sklep internetowy (Next.js 16, Prisma 7, SQLite).

## Uruchomienie

Wymagania: Node.js 20+ i npm.

1. Zainstaluj zależności:

   ```bash
   npm install
   ```

2. Przygotuj środowisko i bazę (skrypt jest idempotentny, można go uruchomić ponownie):

   ```bash
   npm run workshop:setup
   ```

   Skrypt:
   - tworzy `.env` z `.env.example` (jeśli brak),
   - generuje losowy `SESSION_SECRET` (jeśli brak lub jest krótszy niż 32 znaki),
   - wykonuje `prisma generate` i `prisma db push` (tworzy `workshop.db`),
   - ładuje dane testowe (`npm run seed`).

   Kroki, które już zostały wykonane, są pomijane. Stan zapisywany jest w `.workshop/state.json`.

3. Uruchom serwer deweloperski na porcie 3000:

   ```bash
   npm run dev -- --port 3000
   ```

   Skrypt `dev` domyślnie używa portu 3100, a argument `--port` nadpisuje go.

## Weryfikacja w przeglądarce

1. Otwórz `http://localhost:3000`. Strona główna pokazuje tytuł „ShopEasy” i listę polecanych produktów.
2. Przejdź do `http://localhost:3000/login` i zaloguj się danymi testowymi:
   - e-mail: `test@shopeasy.pl`
   - hasło: `Test1234!`
3. Po zalogowaniu nastąpi przekierowanie na stronę główną, a w nagłówku pojawi się imię użytkownika oraz przycisk „Wyloguj”.

## Przydatne komendy

| Komenda | Opis |
| --- | --- |
| `npm run workshop:setup` | Idempotentny setup (env, Prisma, baza, seed) |
| `npm run seed` | Ponowne załadowanie danych testowych (czyści tabele) |
| `npm run typecheck` | Sprawdzenie typów TypeScript |
| `npm run lint` | Lint (ESLint) |
| `npm run lint:fix` | Lint z automatycznymi poprawkami |
| `npm run format` | Formatowanie kodu (Prettier) |
| `npm run format:check` | Sprawdzenie formatowania |

## Rozwiązywanie problemów

- **„Serwer tego workspace już działa”**: poprzedni proces dev nadal działa. Zatrzymaj go (PID znajdziesz w `.workshop/server.json`) i uruchom ponownie.
- **Błąd `SESSION_SECRET`**: w `.env` musi być wartość co najmniej 32 znaki. Uruchom `npm run workshop:setup`.
- **Port zajęty**: wybierz inny port, np. `npm run dev -- --port 3001`.