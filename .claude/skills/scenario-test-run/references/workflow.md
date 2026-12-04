# Workflow testu scenariuszy (semi-manualny)

## 0. Wejście
- Użytkownik podaje scenariusz/usecase (istniejący) albo prosi o nowy run.
- Istniejący handoff z poprzedniego runu: wczytaj go i zacznij od ostatniego otwartego punktu.
- Nowy run: utwórz handoff z [templates/handoff.md](./templates/handoff.md) w `docs/testy/handoffs/yyyy-mm-dd-<slug>.md`.

## 1. Przygotowanie
- Sprawdź, czy app działa (`http://localhost:3000`). Jeśli nie, uruchom `npx next dev -p 3000 --hostname localhost`.
- Otwórz stronę w przeglądarce (`openBrowserPage`).
- Wstrzyknij tracker ([tracker.js](./tracker.js)) przez `runPlaywrightCode`. Ustaw `window.__tracker.setActor('user')` jako domyślnego aktora.
- Zapisz w handoffie: nazwę, rolę/użytkownika/gościa, dane testowe, warunki akceptacji.

## 2. Plan kroków (ask_user)
- Zaproponuj kolejne kroki jako `enum` z `oneOf`, z opcją `multi`, własną propozycją i trybem `manual`/`auto`.
- Zapisz wybór w handoffie. Status kroków oznaczaj symbolami postępu z legendy statusów.

## 3. Tura agenta
- Przed turą: `window.__tracker.setActor('agent')`.
- Wykonaj kroki, po każdym kroku zapisz wpis w handoffie (krok, obserwacja, błąd).
- Na końcu tury: `window.__tracker.setActor('user')`.

## 4. Tura użytkownika (tryb manual)
- Oddaj sterowanie. Po jego zgłoszeniu odczytaj `report()` i dopisz wynik do handoffu.

## 5. Odczyt i weryfikacja
- `report()` zwraca `installId`, `current` (id segmentu bieżącego załadowania) i listę `segments`. Każde zdarzenie ma pole `actor`. Rozdziel akcje agenta i użytkownika po tym polu.
- Segmenty z wcześniejszych załadowań strony są w historii pod swoim `id`. Zapisz w handoffie, który segment dotyczy którego przeładowania.
- Stan UI weryfikuj odczytem strony (`readPage`), nie samym trackerem.
- Po pełnym przeładowaniu tracker znika z `window`, a historia w sessionStorage zostaje. Wstrzyknij tracker ponownie: `installId` zostaje ten sam, powstaje nowy segment.
- Gdy stare segmenty nie są już potrzebne, wywołaj `window.__tracker.clearHistory()`. Zostaje tylko bieżący segment.

## 6. Zamknięcie
- Dopisz podsumowanie: wynik każdego kryterium akceptacji (✅ / ❌ / ⬜, [legenda statusów](../../../instructions/status-legend.md)), otwarte pytania, błędy.
- Jeśli run dotyczy specyfikacji z `docs/specs/`, zaproponuj aktualizację `<temat>-status-ac.md` ([specs.md](../../../rules/specs.md)). Nie zmieniaj specyfikacji w ramach testu.
- Nie zmieniaj kodu aplikacji w trakcie testu. Poprawki to osobne zadanie.
