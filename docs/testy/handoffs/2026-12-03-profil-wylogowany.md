# Handoff: Profil wylogowanego użytkownika (imię i e-mail)

- Data: 2026-12-03
- Scenariusz / usecase: wylogowany użytkownik wchodzi do profilu, sprawdzamy zgodność imienia i e-maila
- Poprzedni handoff: brak
- Tryb: auto

## Rola i dane
- Rola: gość (start), po zalogowaniu użytkownik
- Dane testowe: test@shopeasy.pl / Test1234!, oczekiwane imię „Jan Testowy”, ID konta `user-workshop` (źródło: prisma/seed.ts)

## Warunki akceptacji
- [ ] Wylogowanie kończy sesję (przycisk „Wyloguj” znika, pojawia się link logowania)
- [ ] Wejście na /account/profile jako gość nie pokazuje danych profilu
- [ ] Po zalogowaniu na profilu imię i nazwisko to „Jan Testowy”
- [ ] Po zalogowaniu adres e-mail na profilu to test@shopeasy.pl

## Plan kroków
Legenda: ✅ zrobione

| Nr | Krok | Aktor (agent/user) | Status |
|----|------|--------------------|--------|
| 1  | Wylogowanie przyciskiem „Wyloguj” w nagłówku | agent | ✅     |
| 2  | Wejście na /account/profile jako gość i obserwacja zachowania | agent | ✅     |
| 3  | Logowanie test@shopeasy.pl / Test1234! | agent | ✅     |
| 4  | Odczyt profilu: imię i nazwisko oraz e-mail względem danych testowych | agent | ✅     |

## Log
Dopisuj po każdej turze.
- [krok 1] Wykonano: klik „Wyloguj” w nagłówku (aktor agent). Obserwacja: przekierowanie na /login, link „Jan Testowy” zniknął z nagłówka. Błąd: brak.
- [krok 2] Wykonano: pełne przejście na /account/profile (goto, tracker wstrzyknięty ponownie, ten sam installId, nowy segment). Obserwacja: przekierowanie na /login?next=%2Faccount%2Fprofile, dane profilu nie są pokazane. Błąd: brak.
- [krok 3] Wykonano: wpisanie e-maila i hasła (hasło maskowane w trackerze) i klik „Zaloguj się”. Obserwacja: przekierowanie na /account/profile. Błąd: brak.
- [krok 4] Wykonano: odczyt strony (readPage). Obserwacja: Imię i nazwisko „Jan Testowy”, Adres e-mail „test@shopeasy.pl”, ID konta „user-workshop”. Zgodne z seedem (prisma/seed.ts:218-220). Błąd: brak.
- Tracker (segment bieżący f19cba367da8b132): zdarzenia agenta to kliknięcia na „Zaloguj się” i nawigacja replaceState. Zdarzenia wypełniania pól nie są rejestrowane przez tracker (Playwright fill nie generuje keydown/keyup). Aktor przełączony na user po turze.
- Uwaga: raport zawiera 2 segmenty. Wylogowanie (krok 1) jest w poprzednim segmencie 8c5068c654d758bd, bo przed nim strona została przeładowana.

## Otwarte pytania
- Brak

## Błędy
- Brak

## Podsumowanie
Legenda: ✅ spełnione · ❌ niespełnione · ⬜ nie sprawdzono

- Kryterium 1: ✅ (wylogowanie przekierowuje na /login, link profilu znika)
- Kryterium 2: ✅ (gość trafia na /login?next=%2Faccount%2Fprofile, brak danych profilu)
- Kryterium 3: ✅ (po zalogowaniu profil: „Jan Testowy”)
- Kryterium 4: ✅ (po zalogowaniu profil: test@shopeasy.pl, zgodne z seedem)
