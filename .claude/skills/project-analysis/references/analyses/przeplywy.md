# Analiza: przepływy użytkownika (`przeplywy`)

**Cel:** prześledzić kluczowe scenariusze end-to-end (np. dodanie do koszyka, checkout, logowanie) od UI przez akcje/API do bazy, i wskazać miejsca, w których przepływ może się rozjechać.

**Źródła:** komponenty i strony scenariusza, hooki, store, akcje serwerowe, route handlery, modele danych.

**Narzędzia:** grep (wywołania funkcji między warstwami), view (kod kroków z numerami linii), glob (pliki scenariusza).

## Kroki

- [ ] Ustal listę scenariuszy z użytkownikiem (ask multi).
- [ ] Dla każdego scenariusza zapisz łańcuch: UI → hook/store → akcja/API → baza.
- [ ] Zaznacz punkty decyzyjne (gość vs zalogowany, brak danych, błąd).
- [ ] Zapisz rozbieżności i ryzyka (np. dwa źródła prawdy).
- [ ] Zapisz wnioski, otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Każdy scenariusz ma diagram lub listę kroków z plikami i liniami.
- Każdy punkt decyzyjny ma opisany wynik dla każdej gałęzi.
