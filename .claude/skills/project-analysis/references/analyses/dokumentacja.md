# Analiza: dokumentacja vs kod (`dokumentacja`)

**Cel:** sprawdzić, czy dokumentacja (README, `docs/`, notatki) opisuje to, co kod faktycznie robi. Wskazać nieaktualne i brakujące fragmenty.

**Źródła:** `README*`, `docs/**/*.md`, komentarze w kodzie, wyniki innych analiz w `docs/analizy/`.

**Narzędzia:** glob (lista dokumentów), view (dokumenty i kod), grep (nazwy z dokumentów w kodzie).

## Kroki

- [ ] Zbierz listę dokumentów w zakresie (glob).
- [ ] Wybierz twierdzenia z dokumentów (komendy, ścieżki, zmienne, nazwy tras).
- [ ] Dla każdego twierdzenia znajdź odpowiednik w kodzie (grep/view).
- [ ] Oznacz: zgodne, nieaktualne, brakujące.
- [ ] Zapisz wnioski, otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Każde sprawdzone twierdzenie ma status i źródło po obu stronach (dokument i kod).
