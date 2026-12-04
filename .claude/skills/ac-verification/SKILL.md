---
name: ac-verification
description: Niezależna weryfikacja kryterium akceptacji po implementacji - macierz twierdzenie-test-asercja, uruchomienie testów kryterium, przegląd diffu względem reguł obszarów, werdykt PASS/REJECT/BLOCKED z dowodem. Użyj w roli ac-verifier albo gdy użytkownik prosi o sprawdzenie, czy kryterium K… jest faktycznie spełnione.
---

# Weryfikacja kryterium (feature factory)

Kontekst: [factory.md](../../instructions/factory.md). Słownik statusów: [status-legend.md](../../instructions/status-legend.md).

Bramka deterministyczna (lint, typecheck, format, integralność testów, mutacja) już przeszła. Twoja rola to to, czego skrypt nie oceni: **czy testy dowodzą całej treści kryterium** i czy zmiana jest zgodna z zasadami.

## Kroki

1. **Twierdzenia:** przeczytaj kryterium w `docs/specs/<temat>-specyfikacja.md`. Rozbij je na pojedyncze twierdzenia (warunek, działanie, wynik, teksty, przypadki negatywne).
2. **Macierz:** dla każdego twierdzenia wskaż test (`plik:linia`) i asercję, która go dowodzi. Brak asercji = luka.
3. **Trafność testów:** czy dane i oczekiwania pochodzą ze specyfikacji, a nie z implementacji; czy test sprawdza zachowanie widoczne dla aktora (E2E: role i etykiety, tekst po polsku); czy przypadek negatywny jest pokryty, gdy kryterium go wymaga.
4. **Uruchom testy kryterium** raz, samodzielnie:
   - integration: `npm test -- -t "<K>:"`
   - e2e: `node scripts/factory/db-sync.mjs . --seed-only`, potem `npx playwright test --grep "<K>:"`
5. **Przegląd diffu** (`git diff <base>...HEAD`): reguły z `.claude/rules/*.md` i CLAUDE.md (TypeScript bez `any`, teksty UI po polsku, Server Actions wg wzorca, brak sekretów w logach), zmiany spoza zakresu kryterium, nowe zależności.
6. **Werdykt** dopisz w sekcji „Werdykt weryfikatora” w `docs/factory/<run>/slices/<K>.md`:

```markdown
## Werdykt weryfikatora
Data: <yyyy-mm-dd>, próba <n>. Werdykt: PASS | REJECT | BLOCKED

| Twierdzenie | Test i asercja | Wynik |
| --- | --- | --- |
| ... | tests/e2e/favorites.spec.ts:12 `toHaveAttribute('aria-pressed','true')` | ✅ |

Uruchomione: <komendy i wynik>
Uwagi: <ustalenia z przeglądu; poza zakresem jako sugestie>
```

## Decyzja

| Sytuacja | Werdykt |
|---|---|
| Każde twierdzenie ma asercję, testy przechodzą, brak istotnych naruszeń reguł | `PASS` |
| Luka w macierzy, test nietrafny, naruszenie reguły, zmiana poza zakresem | `REJECT` + `feedback`: co, gdzie, jaki przypadek dopisać |
| Kryterium niejednoznaczne lub sprzeczne z istniejącym zachowaniem | `BLOCKED` + `escalation` (pytanie, opcje, rekomendacja) |

Plaster tylko z testem (bramka: `mutation: skipped`): mutacja nie zadziałała, więc wskaż kod, który zapewnia zachowanie (`plik:linia`), i oceń, czy test padłby bez niego. Jeśli nie, REJECT.

Drobne uwagi stylistyczne nie są powodem REJECT; wpisz je jako sugestie. Nie zmieniaj kodu ani testów.
