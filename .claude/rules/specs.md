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

## Test przynależności fragmentu

Jeśli zmiana realizacji, która nie zmienia zachowania widocznego dla aktorów, wymagałaby edycji tego fragmentu, fragment należy do dokumentu technicznego. Pozostałe fragmenty należą do specyfikacji produktowej.

## Oznaczenia

Fakt ze źródłem (plik, handoff, komenda) odróżnij od `Założenie:` i od otwartego pytania. Niezatwierdzonej reguły nie przedstawiaj jako wymagania.

## Odpowiedzialność

- Specyfikację produktową prowadzi osoba decydująca o zachowaniu (produkt/biznes).
- Dokument techniczny prowadzi zespół deweloperski.

TODO: konwencja nazw i statusów dla dokumentów technicznych.
