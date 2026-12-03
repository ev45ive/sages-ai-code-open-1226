---
name: scenario-test-run
description: Semi-manualne testy scenariuszy w przeglądarce dla ShopEasy. Używaj, gdy użytkownik chce przejść scenariusz/usecase, wznowić run z handoffu albo rozpocząć nowy run testowy z trackerem akcji (mysz/klawiatura) i rozróżnianiem aktora agent/user.
---

# Scenario test run

Skill prowadzi test scenariuszy w przeglądarce (SPA) z zapisem na bieżąco do handoffu.

## Zasady
- Plan kroków ustalaj przez `ask_user` (multi: wybór z listy, własna propozycja, tryb `manual`/`auto`). Nie pytaj zwykłym tekstem.
- Przed turą agenta ustaw `window.__tracker.setActor('agent')`, na końcu tury wróć do `'user'`.
- Po każdej turze zapisz w handoffie: kroki, obserwacje, otwarte pytania, błędy.
- Nie zmieniaj kodu aplikacji w trakcie testu.
- Odpowiedzi po polsku. Fakty oddziel od założeń.

## Workflow
Szczegóły: [references/workflow.md](references/workflow.md).

0. Wejście: istniejący scenariusz/usecase albo handoff z poprzedniego runu. Nowy run tworzy handoff.
1. Przygotowanie: sprawdź app na `localhost:3000`, otwórz stronę, wstrzyknij tracker.
2. Plan kroków przez `ask_user`.
3. Tura agenta: wykonaj krok, zapisz wpis w handoffie.
4. Tura użytkownika (manual): oddaj sterowanie, po zgłoszeniu odczytaj `report()`.
5. Odczyt i weryfikacja: rozdziel akcje po polu `actor`, stan UI sprawdź przez `readPage`.
6. Zamknięcie: wynik kryteriów akceptacji, otwarte pytania, błędy.

## Dane testowe
- Testowy użytkownik: `test@shopeasy.pl` / `Test1234!` (konto aktywne, bez weryfikacji e-mail).
- Źródło: [prisma/seed.ts](../../../prisma/seed.ts), blok „Testowy użytkownik” (ok. linia 215). Seed tworzy użytkownika o `id: 'user-workshop'`, imię „Jan Testowy”.
- Odtworzenie danych: `npm run seed` (czyści tabelę `user` i tworzy ją ponownie).

## Pliki
| Co | Gdzie |
|----|-------|
| Workflow | [references/workflow.md](references/workflow.md) |
| Narzędzia (browser, ask_user, tracker) | [references/tools.md](references/tools.md) |
| Szablon handoffu | [references/templates/handoff.md](references/templates/handoff.md) |
| Tracker JS (do wstrzyknięcia) | [references/tracker.js](references/tracker.js) |
| Handoffy (wynik runów) | `docs/testy/handoffs/yyyy-mm-dd-<slug>.md` |

Ładuj referencje dopiero, gdy są potrzebne w danym kroku.
