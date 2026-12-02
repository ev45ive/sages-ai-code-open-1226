# Analiza: historia git (`historia-git`)

**Cel:** poznać, jak projekt ewoluował, które obszary zmieniają się najczęściej (ryzyko) i jakie były ważne decyzje.

**Źródła:** historia commitów, tagi, gałęzie, pliki z największą liczbą zmian.

**Narzędzia:** git (`log`, `shortlog`, `log --name-only`, `blame`) — zawsze z `--no-pager`. Wyniki zapisuj z hashami commitów.

## Kroki

- [ ] Ustal zakres czasowy lub zakres commitów z użytkownikiem.
- [ ] Zbierz listę commitów i autorów (`git --no-pager log --oneline`).
- [ ] Policz najczęściej zmieniane pliki w zakresie.
- [ ] Wybierz 3–5 commitów o znaczeniu architektonicznym i zapisz ich hashe.
- [ ] Zapisz wnioski, ryzyka i otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Ranking plików z liczbą zmian i odniesieniem do commitów.
- Każdy wniosek ma hash commitu jako źródło.
