# Analiza: kontekst i mapa terenu (`kontekst-mapa`)

**Cel:** zrozumieć, co jest w zakresie, z czego składa się projekt i jak elementy się łączą. Metoda 1 z przewodnika.

**Źródła:** katalogi `app/`, `lib/`, `components/`, `hooks/`, `store/`, pliki konfiguracyjne (`package.json`, `next.config.*`, `proxy.ts`), `README*`.

**Narzędzia:** glob (struktura plików), grep (eksporty, importy, route handlery), view (zawartość plików z numerami linii).

## Kroki

- [ ] Ustal zakres (ścieżki) z użytkownikiem (ask).
- [ ] Zmapuj strukturę plików w zakresie (glob).
- [ ] Zidentyfikuj punkty wejścia: trasy, layouty, akcje serwerowe, route handlery.
- [ ] Sprawdź ochronę i zależności między warstwami (grep na importy, middleware/proxy).
- [ ] Zapisz tabelę elementów z kolumnami dopasowanymi do zakresu.
- [ ] Zapisz wnioski, luki i otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Każdy element w zakresie ma wpis w tabeli z plikiem i linią.
- Każdy wniosek ma źródło.
- Otwarte pytania mają wskazanego odpowiadającego.
