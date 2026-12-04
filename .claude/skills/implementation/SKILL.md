---
name: implementation
description: Prowadź implementację (etap 5 workflow) jako jawny proces - plastry po jednym kryterium akceptacji, ATDD/TDD (red, green, refactor), bramki akceptacji i dziennik z dowodami. Użyj, gdy użytkownik prosi o zaimplementowanie kryteriów K…, naprawę błędu względem kryterium, "zrób to TDD", etap 5 albo wznowienie przerwanej implementacji, także gdy nie wymienia skilla. Nie służy do pisania specyfikacji (evolving-specs) ani do ręcznych testów scenariuszy (scenario-test-run).
---

# Implementacja

Status: szkic, w pilotażu (tryb `fabryka` w feature factory). Niepodłączony w tabeli etapów [workflow.md](../../instructions/workflow.md).

Prowadź implementację tak, żeby człowiek mógł w każdej chwili zobaczyć, co jest robione, dlaczego i na jakiej podstawie uznane za działające. Małe kroki i pokazane wyniki pozwalają wykryć błędne założenie po jednym kryterium, a nie po całym zakresie.

Kontrakt etapu: [workflow.md](../../instructions/workflow.md). Reguły obszarów z `.claude/rules/` i [CLAUDE.md](../../../CLAUDE.md) obowiązują bez zmian.

## Tryb działania (parametr)

Skill przyjmuje opcjonalny parametr `tryb=<wartość>` w argumentach, np. `/implementation tryb=krok koszyk K14`. Równoważne polecenie słowne też ustawia tryb.

| Wartość | Zatrzymanie na akceptację |
|---|---|
| `plaster` (domyślny) | po każdym plastrze |
| `krok` (alias `tdd`) | po każdym kroku pętli |
| `zakres` | po całym zakresie |
| `fabryka` | brak; agent `implementer` w feature factory (patrz „Tryb fabryka”) |

Nie pytaj o tryb: bez parametru przyjmij `plaster` i powiedz to przy liście plastrów. Użytkownik może zmienić tryb w trakcie; zapisz zmianę w dzienniku. Akceptacja listy plastrów i warunki stopu obowiązują w każdym trybie.

### Pytania w trybie interaktywnym

W trybach `plaster` i `krok`/`tdd` zadawaj pytania i proś o akceptację narzędziem pytań (`AskUserQuestion` w Claude, `ask_user` w Copilot), a nie samym tekstem na końcu odpowiedzi. Dotyczy to listy plastrów, bramek i warunków stopu.

- Najpierw opisz w czacie dokładnie, czego dotyczy decyzja, prostym językiem: co było lub ma być, przykład z liczbami (stan przed, działanie, oczekiwany wynik), RED, GREEN, pozostałe sprawdzenia i czego to nie załatwia. Pomiń to, czego na danym etapie jeszcze nie ma.
- Potem zadaj pytanie narzędziem pytań w tej samej rozmowie. Z własnej inicjatywy nie przenoś wyjaśnień ani pytań do plików: ani do dziennika, ani do komentarzy w kodzie. Wyjątkiem są komentarze na życzenie (niżej).
- W dzienniku możesz przed pytaniem dodać wstępny, niekompletny wpis kroku z dopiskiem „czeka na decyzję”. Po odpowiedzi uzupełnij go o decyzję i datę.
- Podaj konkretne opcje ze skutkami, rekomendowaną jako pierwszą.
- Brak odpowiedzi to nie zgoda.

### Komentarze w kodzie na życzenie

W pytaniu po RED i po GREEN (w trybie `plaster`: w bramce plastra) zawsze dodaj opcję „Komentarze w kodzie”: wyjaśnienie na miejscu, zanim użytkownik zdecyduje. Ta sama procedura obowiązuje bez wybierania opcji, gdy użytkownik sam dopisał w kodzie pytanie: dodaj wyjaśnienie, zanim przejdziesz dalej.

1. Przeczytaj pliki kroku (po RED test, po GREEN kod i test) i znajdź komentarze oraz pytania dopisane przez użytkownika.
2. Dodaj tymczasowe komentarze ze znacznikiem `TEMP`, opisujące krok po kroku, co się dzieje i z którym kryterium się to wiąże. Język wg zasad projektu ([CLAUDE.md](../../../CLAUDE.md)).
3. Na każde pytanie użytkownika odpowiedz bezpośrednio pod nim (`TEMP answer:`) i powtórz odpowiedź w czacie po polsku. Nie zmieniaj ani nie usuwaj wtedy komentarzy użytkownika.
   - Pytanie o zachowanie biblioteki lub frameworka: przed odpowiedzią sprawdź je w dokumentacji (Context7, a gdy go brak, oficjalna dokumentacja) dla wersji z [package.json](../../../package.json). Nie odpowiadaj z pamięci.
   - Opcjonalnie dodaj pod odpowiedzią link do źródła (`TEMP source: <url>`). Podawaj tylko adres, który faktycznie zwróciło sprawdzenie; nie składaj go z pamięci.
   - Gdy dokumentacji nie udało się sprawdzić albo nie obejmuje tej wersji, napisz to w odpowiedzi i oznacz ją jako założenie.
4. Nie zmieniaj przy tym działania kodu ani testów. Uruchom lint, testy i typecheck; po RED testy mają nadal nie przechodzić z tego samego powodu.
5. Zapytaj ponownie o tę samą bramkę: wyjaśnienie wystarcza / kolejne pytania (kolejna runda) / przerwa.

Przed zamknięciem plastra i przed commitem usuń komentarze `TEMP` oraz pytania użytkownika, na które padła zaakceptowana odpowiedź, i sprawdź wyszukiwaniem, że żaden nie został. Jeśli wyjaśnienie ma zostać w kodzie na stałe, uzgodnij to i zapisz je jako zwykły komentarz. W dzienniku odnotuj tylko, że była runda komentarzy.

### Tryb fabryka

Ustawiany przez fabrykę ([factory.md](../../instructions/factory.md)); nadpisuje w tym skillu wszystko, co dotyczy pytań, bramek użytkownika i commitów.

| Element skilla | W trybie `fabryka` |
|---|---|
| Zakres | jedno kryterium z promptu; context pack `docs/factory/<run>/slices/<K>.md` zastępuje listę plastrów |
| Bramki i pytania (`AskUserQuestion`) | brak; warunki stopu kończą przebieg wynikiem `BLOCKED` (`escalation`) albo `FAILED` |
| Komentarze `TEMP` | nie dodawaj |
| Wynik bazowy | testy obszaru, `npm run lint`, `npm run typecheck` przed zmianą; zapisz w dzienniku |
| Dziennik | sekcja „Dziennik implementera” w `slices/<K>.md` (RED, GREEN, REFACTOR, zmienione pliki, decyzje i założenia); nie twórz osobnego `*-dziennik-implementacji.md` |
| Zmiana schematu Prisma | po edycji `prisma/schema.prisma` i `prisma/seed.ts`: `node scripts/factory/db-sync.mjs .` |
| E2E | przed uruchomieniem: `node scripts/factory/db-sync.mjs . --seed-only`; testy `npx playwright test --grep "<K>:"` |
| Commit | nie commituj; fabryka commituje po wyniku `GREEN` |
| Ponowna próba | prompt zawiera uwagi bramki lub weryfikatora; zacznij od testu, który je wykazuje |
| Test przechodzi przed zmianą | sprawdź trafność testu (czy na pewno sprawdza treść kryterium); jeśli zachowanie już istnieje (wcześniejszy plaster lub kod sprzed funkcji), zostaw test jako regresyjny, nie dopisuj kodu i zwróć `GREEN` z dopiskiem „zachowanie istniało, plaster tylko z testem” w `evidence` |

Wynik `GREEN` tylko wtedy, gdy test kryterium był czerwony z powodu brakującego zachowania i jest zielony po zmianie (albo zachowanie już istniało, patrz wiersz wyżej), a lint i typecheck nie mają nowych błędów.

## Wejście

| Element | Gdy brakuje |
|---|---|
| ID kryteriów w zakresie i specyfikacja | zapytaj; nie zgaduj zakresu |
| Wybrane warianty z projektu technicznego | jeśli kryterium wymaga nierozstrzygniętego wyboru, wróć do etapu 3 |
| Plan weryfikacji | zaproponuj warstwę i przykłady w liście plastrów do akceptacji |

Ścieżka skrócona dla błędu: wystarczy kryterium i jeden wiersz planu.

## 0. Start

1. Przeczytaj wskazane dokumenty. Jeśli dziennik dla tematu istnieje, wznów od pierwszego niezamkniętego plastra.
2. Uruchom wynik bazowy: istniejące testy obszaru, `npm run lint`, `npm run typecheck` ([commands.md](../../instructions/commands.md)). Zapisz, co nie przechodzi przed zmianą, żeby nie przypisać tego sobie.
3. Przygotuj listę plastrów: kryterium, warstwa testu, przykłady, przewidywane pliki, kolejność (najpierw zależności i ryzyka).
4. Ustal tryb z parametru (patrz „Tryb działania”).

**Bramka:** użytkownik akceptuje listę plastrów. Dopiero potem edytuj kod.

### Błędy istniejące przed zmianą

- Plaster nie może dodać błędu: porównuj konkretne błędy (plik i reguła lub test), nie tylko ich liczbę.
- Błędów z wyniku bazowego nie naprawiaj przy okazji; wypisz je jako osobne zadanie.
- [definition-of-done.md](../../instructions/definition-of-done.md) nadal wymaga przejścia bez błędów. Jeśli baza na to nie pozwala, napisz w raporcie, że punkt nie jest spełniony i dlaczego.

## Wybór warstwy testu

Wybierz najniższą warstwę, która potrafi wykazać błąd.

| Warstwa | Kiedy |
|---|---|
| Jednostkowa | reguła bez bazy i przeglądarki: limity, łączenie, suma |
| Integracyjna | Server Action lub zapytanie do bazy, na osobnej bazie testowej |
| Komponentowa | zachowanie kontrolki, którego nie da się sprawdzić niżej |
| E2E | przepływ aktora przez kilka warstw; asynchroniczne Server Components ([e2e.md](../../rules/e2e.md)) |
| Obserwacja | wygląd i układ; zapisz, co i jak sprawdzono |

Przed użyciem warstwy sprawdź w [package.json](../../../package.json), czy jest dla niej narzędzie. Jeśli nie ma, zatrzymaj się: instalacja i konfiguracja wymagają zgody. Nie zastępuj brakującego runnera własnym skryptem. Testy nie mogą zmieniać bazy deweloperskiej bez zgody.

## Pętla plastra

Jeden plaster to jedno kryterium (lub jeden jego przypadek, gdy jest duże).

| Krok | Działanie | Dowód w dzienniku |
|---|---|---|
| 1. Wybór | podaj ID, przykłady i oczekiwany wynik | wiersz plastra |
| 2. RED | napisz test z ID w nazwie, np. `K14: caps quantity at stock`; uruchom | komenda i komunikat błędu |
| 3. GREEN | najmniejsza zmiana, która spełnia test | komenda i wynik, zmienione pliki |
| 4. REFACTOR | porządkuj tylko kod tego plastra, przy zielonych testach; resztę zgłoś jako sugestie | wynik testów po zmianie |
| 5. Bramka | testy obszaru, `npm run lint`, `npm run typecheck` bez nowych błędów względem wyniku bazowego; streść diff | porównanie z bazą i decyzja użytkownika wg trybu |

Linter nie działa po każdej edycji. W każdym kroku, który zmienia pliki, najpierw dokończ zmiany, potem uruchom `npm run lint`, a dopiero potem testy.

RED ma znaczenie tylko wtedy, gdy test pada z powodu brakującego zachowania. Błąd importu, konfiguracji albo literówka to nie RED.

Przed zmianą istniejącego, nieotestowanego kodu dopisz test charakteryzujący to, co ma zostać bez zmian.

Kiedy test przed kodem nie ma sensu (spike, układ UI, sama treść), powiedz to, zapisz powód i podaj inny sposób sprawdzenia. Kod ze spike'a nie wchodzi do rozwiązania bez przejścia pętli.

## Warunki stopu

| Sytuacja | Działanie |
|---|---|
| Specyfikacja nie rozstrzyga zachowania | pytanie do użytkownika; powrót do etapu 1 |
| Potrzebny wybór spoza projektu technicznego | powrót do etapu 3 |
| Test przechodzi przed zmianą | sprawdź, czy test jest trafny; pokaż użytkownikowi i nie dopisuj kodu |
| Problem techniczny, którego nie udało się od razu rozwiązać | zatrzymaj się i zapytaj |
| Istniejący test przestał przechodzić | pokaż go; nie zmieniaj bez uzgodnienia |
| Zmiana wychodzi poza listę plastrów | zaproponuj aktualizację listy |

Nie osłabiaj, nie pomijaj i nie usuwaj testu po to, żeby przeszedł. Nie zmieniaj specyfikacji ani treści kryteriów.

## Dziennik

Prowadź `docs/specs/<temat>-dziennik-implementacji.md` wg [szablonu](assets/journal-template.md). Uzupełniaj po każdym kroku, nie na końcu: ma pozwalać na przegląd i wznowienie bez historii rozmowy. Wklejaj tylko istotny fragment wyniku.

Instalacja i konfiguracja narzędzi to osobny temat z własnym dziennikiem. Dziennik funkcji tylko do niego linkuje, a zmiany infrastruktury commituje się oddzielnie.

Kolumnę „Stan” plastrów wypełniaj symbolami postępu z [legendy statusów](../../instructions/status-legend.md); powód ⏸️ lub ❌ zapisz w przebiegu.

Dziennik nie zawiera statusów kryteriów. Te należą do `<temat>-status-ac.md` (etap 6).

## Wyjście

1. Sprawdź [definition-of-done.md](../../instructions/definition-of-done.md).
2. Raport: plastry zamknięte i otwarte, komendy i wyniki, czego nie zweryfikowano, założenia, sugestie poza zakresem.
3. Przekaż do etapu 6. Zielony test plastra to dowód do weryfikacji, a kryterium oznacz ✅ dopiero, gdy sprawdzona jest cała jego treść.

Commit i push tylko na prośbę użytkownika ([git.md](../../instructions/git.md)).
