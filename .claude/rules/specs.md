---
paths:
  - "docs/specs/**"
---

# Specyfikacje (`docs/specs/`)

Główne narzędzie do pracy z tym katalogiem: skill [evolving-specs](../skills/evolving-specs/SKILL.md). Jego procedury, szablony i checklisty obowiązują; ta reguła określa tylko podział odpowiedzialności.

## Cel dokumentów

- **Specyfikacja produktowa** (`<temat>-specyfikacja.md`) opisuje, co system ma robić i dla kogo, w języku zachowania widocznego dla aktorów. Typ: `feature-spec` w skillu.
- **Dokument techniczny** (`<temat>-technical-design.md`) opisuje, jak to jest zrealizowane w tym kodzie. Typ: `technical-design` w skillu.
- **Pytania i założenia** trafiają do osobnego pliku (`<temat>-otwarte-pytania.md`, typ `open-questions`). Specyfikacja zawiera odnośnik do tego pliku.
- **Plan weryfikacji** (`<temat>-plan-weryfikacji.md`, typ `verification-plan`) opisuje, jak sprawdzić kryteria. Bez wyników.
- **Stan realizacji** (`<temat>-status-ac.md`, typ `implementation-status`) mówi, które kryteria są dziś spełnione i na jakiej podstawie.
- **Dziennik implementacji** (`<temat>-dziennik-implementacji.md`, skill [implementation](../skills/implementation/SKILL.md), [szablon](../skills/implementation/assets/journal-template.md)) zapisuje plastry, przebieg i dowody z etapu 5. Bez statusów kryteriów.

Etapy, w których powstają te dokumenty: [workflow.md](../instructions/workflow.md).

## Test przynależności fragmentu

1. Fragment zmienia się, bo zmienił się stan kodu lub wynik sprawdzenia, a wymaganie nie: stan realizacji.
2. Zmiana realizacji, która nie zmienia zachowania widocznego dla aktorów, wymagałaby edycji fragmentu: dokument techniczny.
3. Pozostałe fragmenty: specyfikacja produktowa.

## Kryteria i statusy

- Kryteria akceptacji mają stałe ID i są zdefiniowane tylko w specyfikacji. Inne dokumenty odwołują się do ID.
- Specyfikacja i dokument techniczny nie podają, czy kryterium jest spełnione.
- Statusy: ✅ spełnione / ❌ niespełnione / ⬜ nie sprawdzono. Symbole statusów i postępu: [status-legend.md](../instructions/status-legend.md).

## Decyzje

Decyzje o zachowaniu produktu zapisuj w pliku pytań (lub typem `decision`). Decyzje architektoniczne zapisuj tylko jako ADR (skill [project-docs](../skills/project-docs/SKILL.md)); dokument techniczny linkuje do ADR.

## Oznaczenia

Fakt ze źródłem (plik, komenda) odróżnij od `Założenie:` i od otwartego pytania. Niezatwierdzonej reguły nie przedstawiaj jako wymagania. Specyfikacja i dokument techniczny nie odwołują się do handoffów testowych. Stan realizacji może je linkować, ale istotną obserwację zapisuje u siebie.

## Odpowiedzialność

- Specyfikację produktową prowadzi osoba decydująca o zachowaniu (produkt/biznes).
- Dokument techniczny, plan weryfikacji, dziennik implementacji i stan realizacji prowadzi zespół deweloperski.

TODO: konwencja nazw i statusów dla dokumentów technicznych.
