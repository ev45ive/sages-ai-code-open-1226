# Analiza: uruchomienie i konfiguracja (`uruchomienie`)

**Cel:** ustalić, jak projekt uruchomić lokalnie, jakie są wymagane zmienne środowiskowa i skrypty, oraz co może się wysypać na starcie.

**Źródła:** `package.json` (skrypty), `scripts/`, `.env.example` / `.env*`, `next.config.*`, `README*`, `prisma.config.*`.

**Narzędzia:** view (pliki konfiguracyjne), grep (`process.env`, odczyty konfiguracji), glob (skrypty i pliki env). Uruchomienie komend tylko po zgodzie użytkownika.

## Kroki

- [ ] Odczytaj skrypty z `package.json` i zapisz ich znaczenie.
- [ ] Zbierz wszystkie odczyty `process.env` i zestaw z `.env.example`.
- [ ] Porównaj wymagane zmienne z dokumentacją; oznacz brakujące lub nieudokumentowane.
- [ ] (Za zgodą) uruchom `typecheck` / `lint` i zapisz wynik.
- [ ] Zapisz wnioski, ryzyka i otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Lista skryptów i wymaganych zmiennych z odniesieniem do pliku i linii.
- Każda rozbieżność między kodem a dokumentacją jest zapisana jako wniosek lub pytanie.
