# Analiza: statyczna jakości kodu (`analiza-statyczna`)

**Cel:** znaleźć wzorce ryzyka w kodzie bez jego uruchamiania: nieobsłużone błędy, `any`, duplikacje, zbyt duże pliki, sekrety w kodzie, niespójności w obsłudze autoryzacji.

**Źródła:** pliki TypeScript/TSX w zakresie, konfiguracja `tsconfig.json`, `eslint.config.*`.

**Narzędzia:** grep (wzorce), view (kontekst z numerami linii), glob (rozmiary i lista plików). Komendy `typecheck` i `lint` tylko za zgodą użytkownika.

## Kroki

- [ ] Ustal zakres i listę reguł z użytkownikiem.
- [ ] Wyszukaj wzorce ryzyka (grep): `any`, `as unknown`, `catch {}`, `dangerouslySetInnerHTML`, twarde sekrety, `TODO`/`FIXME`.
- [ ] Zweryfikuj każdy trafiony wzorzec w kontekście (view).
- [ ] Odnotuj fałszywe alarmy osobno.
- [ ] Zapisz wnioski, ryzyka i otwarte pytania.
- [ ] Zaproponuj kolejny krok lub zakończenie.

## Kryteria zakończenia

- Każdy zgłoszony problem ma plik, linię i potwierdzenie w kontekście.
- Fałszywe alarmy są wymienione, żeby nie wracać do nich w kolejnych analizach.
