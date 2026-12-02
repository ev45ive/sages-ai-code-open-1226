# Lista analiz

Źródło prawdy dla metod. Dodanie nowej analizy = nowy wiersz w tabeli + plik `analyses/<id>.md`.

| id | Nazwa | Cel | Główne źródła | Narzędzia | Checklista |
|----|-------|-----|---------------|-----------|------------|
| `kontekst-mapa` | Kontekst i mapa terenu | Zrozumieć stack, deployment, punkty wejścia i strukturę | manifesty (`package.json`, `*.csproj`, `pom.xml`…), README, konfiguracja, CI, `scripts/`, `.env.example` | glob, grep, view | [analyses/kontekst-mapa.md](analyses/kontekst-mapa.md) |
| `uruchomienie` | Uruchomienie lokalne | Zobaczyć zachowanie systemu w działaniu | README, skrypty setup/dev, testy, logi | powershell (uruchomienie), przeglądarka, testy | [analyses/uruchomienie.md](analyses/uruchomienie.md) |
| `baza-danych` | Baza jako źródło prawdy | Poznać domenę przez schemat i dane | schemat (`schema.prisma`, migracje, DDL), seed, widoki/triggery | grep, view, narzędzia DB (`--no-data`) | [analyses/baza-danych.md](analyses/baza-danych.md) |
| `historia-git` | Historia Git | Znaleźć hotspoty i kruche miejsca | `git log`, `shortlog`, `blame` | git CLI | [analyses/historia-git.md](analyses/historia-git.md) |
| `analiza-statyczna` | Analiza statyczna i metryki | Rozmiar, zależności, warstwy, martwy kod | kod źródłowy, importy | grep, glob, `tsc`/`eslint`, cloc/tokei, madge | [analyses/analiza-statyczna.md](analyses/analiza-statyczna.md) |
| `przeplywy` | Przepływy end-to-end | Prześledzić 2–3 kluczowe przypadki użycia | route handlers, server actions, serwisy, zapytania | grep, view, debugger, search_code_subagent | [analyses/przeplywy.md](analyses/przeplywy.md) |
| `dokumentacja` | Dokumentowanie w trakcie | Zapisać mapę, słownik i pułapki w `docs/` | wyniki poprzednich analiz | view, edit | [analyses/dokumentacja.md](analyses/dokumentacja.md) |

## Mapowanie na pytania (krok 1)

Dla każdej analizy zaproponuj w multi-select tylko jej źródła i narzędzia z tabeli. Pozycje są zawsze zgodne z tabelą powyżej.

Każda analiza z tabeli to osobna opcja (label = `id`). Przy `AskUserQuestion` (max 4 opcje na pytanie) podziel listę na grupy po ≤ 4, np. 4 + 3, zgodnie z sekcją „Pytania” w [workflow-steps.md](workflow-steps.md). Dotyczy to też źródeł i narzędzi, gdy jest ich więcej niż 4.
