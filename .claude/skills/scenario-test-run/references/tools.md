# Narzędzia i ich użycie

## Przeglądarka
- `openBrowserPage` otwiera adres lub przełącza na istniejącą kartę.
- `readPage` zwraca drzewo dostępności z referencjami `ref`. Referencje zmieniają się po nawigacji i re-renderze, więc odczytuj stronę ponownie przed kliknięciem.
- `clickElement`, `typeInPage`, `hoverElement`, `navigatePage` działają na `ref`. Wykonuj kliknięcia sekwencyjnie, nie równolegle.
- `runPlaywrightCode` wykonuje `page.evaluate`. Używaj go do wstrzyknięcia trackera i odczytu `window.__tracker.report()`.
- `screenshotPage` do dowodu wizualnego w handoffie.
- Po kliknięciu, które zmienia koszyk lub listę, odczekaj i odczytaj stan ponownie. Pierwszy odczyt po hydratacji bywa pusty.

## ask_user
- Używaj do wyboru kolejnych kroków: `requestedSchema` z polem `enum` lub `oneOf` (wybór pojedynczy) albo `items.anyOf` (multi).
- Zawsze dodaj opcję własnej propozycji (pole tekstowe) i przełączenia trybu `manual`/`auto`.
- Nie pytaj zwykłym tekstem.

## Claude / Copilot
- Claude Code: skill ładuje się z `.claude/skills/scenario-test-run/SKILL.md`. Referencje czytaj dopiero po wskazaniu w tabeli ładowania.
- Copilot: te same pliki są dostępne przez odczyt. Ask_user działa w obu środowiskach.

## Tracker
- Wstrzyknięcie: `runPlaywrightCode` z zawartością [tracker.js](./tracker.js).
- Przełączenie aktora: `window.__tracker.setActor('agent')` lub `'user'`.
- Odczyt: `window.__tracker.report()`.
- Czyszczenie bieżącego segmentu: `window.__tracker.clear()`. Nie czyści stanu aplikacji.
- Czyszczenie historii z poprzednich przeładowań: `window.__tracker.clearHistory()`.
- Identyfikatory: `window.__tracker.installId` (stały dla karty) i `window.__tracker.segmentId` (nowy po każdym przeładowaniu).
