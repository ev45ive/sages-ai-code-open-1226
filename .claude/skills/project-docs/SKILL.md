---
name: project-docs
description: Utrzymuje dokumentację projektu (README, getting-started, .env.example, architektura, API, ADR z indeksem, słownik, CONTRIBUTING) zgodnie z szablonami i checklistami. Prowadzi interaktywnie przez tworzenie, aktualizację lub audyt dokumentów, proponuje komendy do uruchomienia (użytkownik akceptuje lub odrzuca). Użyj, gdy użytkownik prosi o dokumentowanie zmiany, aktualizację docs, nowy ADR, sprawdzenie zgodności dokumentacji z kodem albo przed PR.
---

# Dokumentacja projektu (project-docs)

Skill koordynuje przebieg. Treść każdego typu dokumentu (procedura, pytania, źródła, komendy, checklista) jest w `references/checklists/<id>.md`. Ładujesz ją dopiero wtedy, gdy typ jest wybrany.

## Zasady

- **Pytaj narzędziem do pytań** (`ask_user`, a gdy niedostępne, `AskUserQuestion`), nigdy zwykłym tekstem. Każdą decyzję zbieraj formularzem.
- **Fakty z kodu, nie z pamięci.** Każdy fakt w dokumencie wynika z przeczytanego pliku albo z wyniku zaakceptowanej komendy. Brak danych = `TODO`, nie zgadywanie.
- **Komendy tylko za zgodą.** Nigdy nie uruchamiaj komendy bez akceptacji użytkownika. Odrzucenie nie blokuje procesu, fakt dostaje `TODO`.
- **Sekrety nie trafiają do dokumentów.** Wartości zmiennych środowiskowych, tokenów i haseł nie są przepisywane. Dokumentujesz nazwę, opis i format.
- **Zmiany punktowe.** Edytuj istniejący dokument, nie przepisuj go od nowa. Nie zmieniaj sekcji, których zmiana w kodzie nie dotyczy.
- **Tylko typy z katalogu.** Nie twórz dokumentów spoza `references/doc-catalog.md`.
- **Nie zapisuj bez akceptacji diffu.**
- **Komentarze w kodzie** tylko tam, gdzie wymagają wyjaśnienia (nie dotyczy dokumentów Markdown).

## Tryby

| Tryb | Kiedy | Co robi |
|------|-------|---------|
| **create** | Dokument nie istnieje | Tworzy plik z szablonu, wypełnia faktami z kodu |
| **update** | Dokument istnieje, kod się zmienił | Porównuje sekcje z kodem, proponuje poprawki punktowe |
| **audit** | Użytkownik chce sprawdzić spójność | Przechodzi checklisty bez zapisu, zwraca listę rozjazdów |

## Workflow

Szczegóły każdego kroku są w checkliście typu. Ten plik opisuje tylko kolejność i bramki.

1. **Tryb.** `ask_user`: create, update czy audit.
2. **Zakres.** Ustal listę zmienionych plików: `git diff --name-only` (lub podana przez użytkownika). Dopasuj do kolumny „Triggery” w [doc-catalog.md](references/doc-catalog.md).
3. **Dobór dokumentów.** `ask_user` (multi-select): zaproponuj dokumenty z triggerami, użytkownik zatwierdza lub zmienia. Limit 4 opcji na pytanie: przy większej liczbie dziel na kilka pytań.
4. **Dla każdego wybranego typu:**
   - Załaduj `references/checklists/<id>.md` i wykonaj jej sekcję „Procedura” po kolei.
   - Pytania z sekcji „Pytania” zadawaj tylko o fakty, których nie da się ustalić z kodu.
   - Źródła z sekcji „Źródła” czytaj narzędziami odczytu.
5. **Komendy.** Jeśli checklista wskazuje komendy istotne dla zmiany, pokaż każdą (komenda, powód, czego oczekujesz). `ask_user`: akceptuj lub odrzuć. Po akceptacji uruchom i streść wynik. Dane wrażliwe nie trafiają do dokumentu.
6. **Szkic.** Wypełnij szablon z `references/templates/<id>.md`. Brakujące dane oznacz `TODO`.
7. **Weryfikacja.** Przejdź sekcję „Checklista” typu. Wypisz punkty niezaliczone.
8. **Zatwierdzenie.** Pokaż diff (dla create: całą treść). `ask_user`: zapisać, poprawić czy pominąć.
9. **Indeks.** Jeśli istnieje `docs/README.md`, dopisz lub zaktualizuj link do dokumentu. Typy z własnym indeksem (`adr`) aktualizują go według swojej checklisty.
10. **Podsumowanie.** Lista zmienionych plików, pozostałe `TODO`, rekomendacja (np. „warto dodać ADR”).

## Ładowanie referencji (lazy)

| Kiedy | Ładuj |
|-------|-------|
| Start, dobór typów | `references/doc-catalog.md` |
| Wybrany typ, krok 4 | tylko `references/checklists/<id>.md` tego typu |
| Szkic dokumentu, krok 6 | tylko `references/templates/<id>.md` tego typu |

Nie ładuj checklist ani szablonów innych typów.

## Rozszerzanie

1. Dodaj wiersz do [doc-catalog.md](references/doc-catalog.md).
2. Utwórz `references/templates/<id>.md` i `references/checklists/<id>.md` wg struktury z istniejących checklist (sekcje: Metadane, Triggery, Procedura, Źródła, Pytania, Komendy, Checklista).
3. Uruchom `scripts/check-catalog.ps1`, który sprawdza spójność katalogu i plików.
