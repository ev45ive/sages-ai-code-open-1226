Przy legacy bez dokumentacji najszybciej działa połączenie trzech źródeł: **kod, baza i historia zmian**, sprawdzanych w kolejności od ogółu do szczegółu. Proponuję taki plan:

## 1. Kontekst i „mapa terenu” (30–60 min)
- **Zapytaj ludzi**, nawet jeśli odeszli: co system robi, kto z niego korzysta, co jest krytyczne, co „nie rusza się, bo się psuje”.
- **Sprawdź deployment**: gdzie działa produkcja, jak się ją buduje i wdraża (Dockerfile, docker-compose, pipeline CI w `.github/workflows`, `Jenkinsfile`, skrypty w `scripts/`, konfiguracja serwera).
- **Zidentyfikuj stack** po plikach manifestu: `package.json`, `pom.xml`, `build.gradle`, `requirements.txt`, `*.csproj`, `composer.json`, `go.mod`. Pliki konfiguracyjne (`appsettings`, `.env.example`, `config/`) często mówią więcej niż README.
- **Znajdź punkty wejścia**: `main`, `Program.cs`, `Startup`, routing, kontrolery, harmonogramy zadań (cron, Hangfire, Quartz), konsumenci kolejek, listenery webhooków.

## 2. Uruchomienie lokalnie (najszybszy sposób na zrozumienie)
- Postaw bazę lokalnie (dump/backup z dev lub staging, **nigdy z danymi produkcyjnymi bez anonimizacji**).
- Zbuduj i uruchom aplikację, przejdź przez 2–3 główne ekrany lub endpointy.
- Uruchom testy, jeśli istnieją. Testy często są jedyną żywą dokumentacją zachowania.
- Włącz logowanie zapytań SQL i obserwuj, co aplikacja faktycznie robi.

## 3. Baza danych jako źródło prawdy o domenie
- **Wygeneruj schemat i ERD** (DBeaver, SchemaSpy, pgModeler, `mysqldump --no-data`).
- **Przeanalizuj strukturę:**
  - tabele z największą liczbą wierszy i ostatnią modyfikacją (to zwykle żywe funkcje),
  - klucze obce, które mówią o relacjach,
  - `CHECK`, `UNIQUE`, typy `ENUM` i kolumny statusowe (często to ukryte reguły biznesowe),
  - widoki, procedury, funkcje, triggery (często zawierają logikę poza kodem).
- **Zrób profil danych**: przykładowe rekordy, wartości `DISTINCT` w kolumnach kategorycznych, `NULL`-e, daty i ich zakresy. Dane pokażą, jak system jest używany w praktyce.
- **Zbuduj słownik danych**: nazwa tabeli, co reprezentuje, co oznaczają statusy.

## 4. Historia Git (zobacz, co się zmieniało i gdzie boli)
```powershell
git log --oneline --since="2 years ago" | Measure-Object   # tempo zmian
git shortlog -sn --no-merges                               # kto pisał kod
git log --format= --name-only | Group-Object | Sort-Object Count -Descending | Select-Object -First 20  # hotspoty
git log --oneline -i --grep="fix|hack|workaround|temp"     # miejsca problematyczne
```
- **Hotspoty** (pliki zmieniane najczęściej) to zwykle najważniejsze lub najbardziej kruche moduły.
- Commity typu `hotfix` i `workaround` pokazują ukryte problemy.
- `git blame` na konkretnym fragmencie pokaże kontekst zmiany i jej autora.

## 5. Analiza statyczna i metryki
- **Rozmiar i struktura**: `cloc` lub `tokei` (LOC per język i katalog).
- **Zależności między modułami**: `madge` (JS), `pydeps` (Python), NDepend/Understand (.NET/Java), albo IDE (Call Hierarchy, Find Usages).
- **Martwy kod i długie funkcje**: szybko pokazują, gdzie jest chaos.
- Zidentyfikuj **warstwy** (UI → kontroler → serwis → repozytorium → DB) i sprawdź, czy są przestrzegane.

## 6. Śledzenie przepływów end-to-end
- Wybierz **2–3 kluczowe przypadki użycia** (np. złożenie zamówienia, logowanie, generowanie raportu).
- Dla każdego prześledź drogę: endpoint → serwis → zapytania SQL → efekt w bazie → ewentualne zdarzenia/maile.
- Użyj debuggera z breakpointami albo dodaj tymczasowe logi. Zapisz diagram sekwencji.

## 7. Dokumentuj w trakcie
- Notuj na bieżąco: mapę modułów, słownik pojęć domenowych, znane pułapki, decyzje „dlaczego tak”.
- Zamień to w `docs/` w repozytorium (README z instrukcją uruchomienia, `docs/architecture.md`, `docs/domain-glossary.md`). Następna osoba zaoszczędzi wiele godzin.

## Kolejność działań na pierwszy tydzień
1. Dzień 1: kontekst od ludzi, deployment, uruchomienie lokalne.
2. Dzień 2: schemat bazy, ERD, profil danych.
3. Dzień 3: historia Git, hotspoty, metryki, struktura modułów.
4. Dzień 4–5: śledzenie 2–3 kluczowych przepływów, testy, pierwsze notatki i dokumentacja.

Mogę pomóc w konkretnych krokach w tym repozytorium: przeskanować strukturę projektu i zależności, wygenerować mapę modułów lub szkic dokumentacji architektury, a jeśli podasz dostęp do bazy (lub dump schematu), przygotować opis tabel i relacji.