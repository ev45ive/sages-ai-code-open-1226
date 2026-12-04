# Evolving specs — instrukcja użytkownika

Skill wspiera stopniowe tworzenie i utrzymywanie specyfikacji, reguł, decyzji oraz pytań. Nie wymaga kompletnej dokumentacji na początku projektu. Jest umieszczony lokalnie w `.agents/skills/evolving-specs`; dostępność automatycznego wykrywania i składnia wywołania zależą od klienta i jego konfiguracji. W kliencie bez wykrywania tego katalogu wskaż ścieżkę do `SKILL.md` lub skonfiguruj klienta zgodnie z jego instrukcją; nie zakładaj automatycznej instalacji w Claude lub Copilot.

## Przykłady

- „Użyj evolving-specs, żeby doprecyzować scalanie koszyków.”
- „Sprawdź wymagania checkoutu względem wskazanych dokumentów; nie zmieniaj plików.”
- „Zaktualizuj specyfikację po tej zmianie, pytania biznesowe zapisz na później.”
- „Zaproponuj scalenie powielonych fragmentów dokumentacji.”
- „Wróć do otwartych pytań o płatność.”

Skill korzysta z odpowiednich istniejących dokumentów, w granicach dostępu do projektu. Może użyć narzędzia wyboru pytań dostępnego w danym kliencie albo zwykłego pytania. Gdy możliwe jest kontynuowanie bez odpowiedzi, można wybrać zapisanie pytania na później. Odpowiedź własna jest zawsze możliwa; szczegóły interfejsu zależą od klienta.

## Otwarte pytania

Pytania mogą trafić do istniejącego rejestru projektu lub właściwej sekcji dokumentu. Jeśli takich miejsc nie ma, skill zaproponuje lub utworzy rejestr w lokalizacji zgodnej z projektem i zakresem zlecenia. W podsumowaniu wskaże konkretny plik. Aby wrócić do sprawy, wskaż rejestr lub poproś o otwarte pytania z danego obszaru. Odpowiedź zostaje przeniesiona do właściwej reguły lub decyzji, a pytanie oznaczone jako rozstrzygnięte.

## Katalog i rozwijanie

[Katalog](catalog/document-types.md) jest otwartą listą wskazówek, a nie listą wymaganych dokumentów. Typy i sekcje powstają tylko, gdy są przydatne. Aby dodać typ:

1. Wybierz stabilny identyfikator, np. `integration-contract`.
2. Utwórz `document-types/integration-contract/` i potrzebne pliki: szablon, checklistę i/lub procedurę. Możesz pominąć niepotrzebny zasób.
3. Dopisz wpis do katalogu: ID, cel, przesłanki użycia i względne linki do istniejących zasobów. Wyjaśnij ograniczenia lub powiązania z innymi typami.
4. Sprawdź linki i przetestuj nowe instrukcje na realistycznym zadaniu. Sprawdź także analizę bez edycji oraz odkładanie pytań, jeśli typ ich dotyczy.

Zmiany w szablonach nie zmieniają automatycznie dokumentów projektowych. Wspólne zasady utrzymuj w `references/`, a specyficzne dla typu obok jego szablonu. Przy usuwaniu typu najpierw sprawdź odwołania w katalogu i innych materiałach. Nie trzeba edytować `SKILL.md` przy zwykłym dodaniu typu.

## Granice weryfikacji

Przegląd dokumentów, porównanie z kodem, wykonanie testów i obserwacja w przeglądarce to różne czynności. Skill powinien powiedzieć, które z nich faktycznie wykonał. Nie traktuje kodu jako automatycznego potwierdzenia zamierzeń biznesowych.

## Przykładowe przebiegi pracy

Diagramy przedstawiają przykłady, a nie obowiązkowe etapy każdego zadania. Skill dobiera kroki i dokumenty do celu, dostępnych źródeł oraz instrukcji użytkownika.

### 1. Doprecyzowanie nowej funkcji

Przykład: chcesz uzgodnić zachowanie koszyka po zalogowaniu.

```mermaid
flowchart TD
    A[Opisz potrzebę lub zmianę] --> B[Skill ustala zakres i przegląda dostępne źródła]
    B --> C{Czy istotne reguły są ustalone?}
    C -- Tak --> D[Wybór właściwego dokumentu i potrzebnych sekcji]
    C -- Nie --> E[Pytanie z wariantami i możliwością własnej odpowiedzi]
    E --> F{Co wybiera użytkownik?}
    F -- Odpowiedź --> D
    F -- Odłożenie --> G[Zapis pytania w uzgodnionym miejscu]
    G --> H[Kontynuacja niezależnej pracy]
    D --> I[Uzupełnienie scenariuszy i kryteriów akceptacji]
    H --> I
    I --> J[Kontrola spójności i podsumowanie otwartych kwestii]
```

Jeśli odłożone pytanie uniemożliwia doprecyzowanie części funkcji, ta część pozostaje otwarta. Przykładowe rozwiązanie można oznaczyć jako propozycję, ale nie jako podjętą decyzję.

### 2. Powrót do odłożonego pytania

Przykład: wracasz do zasad scalania koszyków zapisanych podczas wcześniejszej pracy.

```mermaid
flowchart TD
    A[Poproś o otwarte pytania danego obszaru] --> B[Skill odczytuje właściwy rejestr lub dokument]
    B --> C[Przedstawienie kontekstu i możliwości]
    C --> D{Czy decyzja zapadła?}
    D -- Nie --> E[Pytanie pozostaje otwarte]
    D -- Tak --> F[Zapis odpowiedzi i śladu decyzji]
    F --> G[Aktualizacja powiązanych reguł w zakresie zadania]
    G --> H[Oznaczenie pytania jako rozstrzygniętego]
    H --> I[Podsumowanie zmian i ewentualnych konsekwencji]
```

### 3. Przegląd i porządkowanie dokumentacji

Przykład: prosisz o znalezienie rozbieżności lub powielonych opisów checkoutu.

```mermaid
flowchart TD
    A[Wskaż zakres i oczekiwany rodzaj przeglądu] --> B[Skill porównuje dostępne źródła]
    B --> C[Oddzielenie faktów, propozycji i rozbieżności]
    C --> D{Czy zlecono wyłącznie analizę?}
    D -- Tak --> E[Raport bez edycji plików]
    D -- Nie --> F[Poprawki w zakresie zlecenia]
    F --> G{Czy ważną treść warto usunąć lub scalić?}
    G -- Tak --> H[Propozycja z uzasadnieniem i skutkami dla odwołań]
    G -- Nie --> I[Sprawdzenie spójności zmian]
    H --> I
    I --> J[Podsumowanie zmian i zakresu weryfikacji]
```

Przegląd dokumentów sam w sobie nie potwierdza działania aplikacji. Jeśli zlecenie obejmuje także porównanie z kodem lub testy, skill wskazuje osobno, co rzeczywiście sprawdzono.
