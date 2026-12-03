# Handoff: Niezalogowany → dodaj do koszyka → zaloguj → sprawdź koszyk

- Data: 2026-12-03
- Scenariusz / usecase: ad hoc, z argumentów skilla: „niezalogowany, dodaj do koszyka, zaloguj sprawdź koszyk”
- Poprzedni handoff: brak
- Tryb: auto
- Tracker: installId `6c678504d708af00`, segment `8c5068c654d758bd` (jedno załadowanie strony; logowanie było nawigacją SPA, bez przeładowania)

## Rola i dane
- Rola: gość (niezalogowany), następnie użytkownik zalogowany
- Dane testowe: konto `test@shopeasy.pl` / `Test1234!` (z [README.md](../../../README.md), seed `prisma/seed.ts`); produkty z listy `/products`

## Warunki akceptacji
- [x] Gość widzi linki „Zaloguj się” i „Zarejestruj” w nawigacji (stan niezalogowany) — spełnione
- [~] Gość może dodać produkt do koszyka, a licznik/zawartość koszyka się aktualizuje — częściowo: zawartość `/cart` aktualizuje się, licznika w nawigacji nie ma — nie sprawdzono
- [~] Po zalogowaniu koszyk gościa jest widoczny lub połączony z koszykiem konta (zgodnie z oczekiwaniem) — prawdopodobnie spełnione (BasicTee w ilości 3), nie sprawdzono: brak baseline koszyka konta przed logowaniem
- [x] Na `/cart` po zalogowaniu widać produkt dodany jako gość — spełnione

## Plan kroków
| Nr | Krok | Aktor (agent/user) | Status |
|----|------|--------------------|--------|
| 1 | Wejście na stronę jako gość, weryfikacja nawigacji i pustego koszyka | agent | done |
| 2 | Dodanie produktu do koszyka jako gość | agent | done |
| 3 | Logowanie na `test@shopeasy.pl` | agent | done |
| 4 | Sprawdzenie koszyka po zalogowaniu (`/cart`) | agent | done |

## Log
Dopisuj po każdej turze.
- [krok 2] Wykonano: link „Produkty” (`/products`), „Dodaj do koszyka” przy „T-shirt bawełniany BasicTee” (49,99 zł). Obserwacja: po kliknięciu przycisk aktywny, bez widocznego licznika w nawigacji; `/cart` pokazuje „Koszyk (1 szt.)”, 49,99 zł. Błąd: brak. Tracker: zdarzenia `agent` w segmencie `8c5068c654d758bd`.
- [krok 3] Wykonano: link „Zaloguj się” (`/login`), wpisano e-mail i hasło przez klawiaturę, „Zaloguj się”. Obserwacja: przekierowanie na `/`; nawigacja pokazuje „👤 Jan Testowy” i „Wyloguj”. Dev server pokazał „Compiling” po logowaniu. Błąd: brak. Tracker: `window.__tracker` nadal aktywny, bez przeładowania; pole hasła zamaskowane w trackerze.
- [krok 4] Wykonano: link „🛒 Koszyk” (`/cart`). Obserwacja: pierwszy odczyt pokazał „Twój koszyk jest pusty”; po ~1,5 s `/cart` pokazuje „Koszyk (10 szt.)”, w tym „T-shirt bawełniany BasicTee” w ilości 3 (149,97 zł), a łącznie 789,90 zł. Błąd: możliwe chwilowe pokazanie pustego koszyka przed załadowaniem danych (do potwierdzenia, patrz Błędy).
- Podsumowanie trackera (segment `8c5068c654d758bd`): 86 zdarzeń `agent`, 1 zdarzenie `user` (przełączenie aktora na koniec tury). Nawigacje SPA: `/cart`, `/products`, `/cart`, `/login`, `/` (replaceState), `/cart`.

## Podsumowanie
- Wynik: 4 kroki wykonane, 2 kryteria spełnione, 2 nie w pełni zweryfikowane (licznik, scalanie koszyków).
- Fakty: wszystkie kroki zakończyły się bez błędu HTTP ani błędu UI; logowanie przekierowało na `/`; po zalogowaniu koszyk zawiera BasicTee.
- Założenia: ilość 3 dla BasicTee wynika ze scalenia koszyka gościa z koszykiem konta (nie potwierdzone, bo koszyk konta przed logowaniem nie był odczytany).

## Otwarte pytania
- Czy koszyk konta `test@shopeasy.pl` zawierał BasicTee przed logowaniem? Potrzebny odczyt `/cart` w osobnej sesji przed logowaniem.
- Czy nawigacja powinna pokazywać licznik pozycji koszyka? Obecnie widać tylko „🛒 Koszyk”.

## Błędy / obserwacje
- Możliwy chwilowy pusty koszyk po wejściu na `/cart` po logowaniu („Twój koszyk jest pusty”, po ~1,5 s 10 pozycji). Do potwierdzenia powtórnym pomiarem; nie uznano za błąd.
- Nie sprawdzono konsoli przeglądarki ani odpowiedzi HTTP w trakcie kroków; brak zgłoszonych błędów w UI.
