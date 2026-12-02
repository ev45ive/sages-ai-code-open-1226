# Kroki procesu (0–6)

Ten plik opisuje workflow koordynowany przez `SKILL.md`. Każdy krok ma wejście, akcję, wyjście i punkt decyzji dla użytkownika.

## Pytania (ask_user / AskUserQuestion)

Skill działa z dwoma narzędziami. Użyj tego, które jest dostępne.

| Typ w krokach | `ask_user` | `AskUserQuestion` |
|---------------|-----------|-------------------|
| enum (jedna z wielu) | pole typu enum | `multiSelect: false` |
| array (wiele z wielu) | pole typu array | `multiSelect: true` |
| boolean (potwierdzenie) | pole typu boolean | 2 opcje: „Tak” / „Nie” |

Zasady dla obu narzędzi:

- **Każda pozycja katalogu/checklisty to osobna opcja.** Label to `id` (lub nazwa kroku), opis to jedno zdanie z katalogu. Nie łącz pozycji i nie pomijaj żadnej.
- Pierwsza opcja jest domyślna. W `AskUserQuestion` dopisz do niej „(Recommended)”.
- Nie dodawaj opcji „Inne”. `AskUserQuestion` dodaje ją sam.

Dodatkowe limity `AskUserQuestion`: 2–4 opcje na pytanie, 1–4 pytania na wywołanie, header do 12 znaków.

- **Opcji ≤ 4:** jedno pytanie.
- **Opcji 5–16:** podziel na kolejne pytania po ≤ 4 opcje w jednym wywołaniu (headery „Metoda 1/2”, „Metoda 2/2”). Dla wyboru jednej opcji z wielu pytań użyj `multiSelect: true` i poinformuj, że wybierasz jedną, albo pytaj dwuetapowo (grupa, potem pozycja).
- **Opcji > 16:** pytaj etapami (najpierw grupa, potem pozycje z grupy).
- Przed wywołaniem napisz jedno zdanie, dlaczego opcje są podzielone.
- Jeśli użytkownik odrzuci formularz, nie powtarzaj go. Zapytaj, co zmienić.

## Krok 0 – Wybór metody

- **Wejście:** prośba użytkownika o analizę.
- **Akcja:** załaduj `analysis-catalog.md`, zapytaj (enum) o metodę, pokazując wszystkie analizy z katalogu osobno (7 analiz to 4+3 w `AskUserQuestion`). Pierwsza pozycja to domyślna.
- **Wyjście:** `id` wybranej analizy (lub wiele, jeśli użytkownik chce „pełną” analizę – wtedy kolejność jak w katalogu).
- **Decyzja:** brak – metoda jest wybierana przez użytkownika.

## Krok 1 – Źródła i narzędzia

- **Akcja:** z sekcji „Źródła” i „Narzędzia” wybranej analizy zbuduj pytanie multi-select (ask_user, array).
- **Wyjście:** lista wybranych źródeł i narzędzi.
- **Zasada:** nie proponuj źródeł spoza katalogu bez pytania użytkownika.

## Krok 2 – Zakres i kroki

- **Akcja:** załaduj `analyses/<id>.md`. Zaproponuj zakres (enum: pełny / ograniczony do podkatalogu / ograniczony do jednego obszaru) i listę kroków z checklisty.
- **Wyjście:** zatwierdzony zakres i kroki.
- **Decyzja:** potwierdzenie (boolean). Bez potwierdzenia nie tworzysz handoff.

## Krok 3 – Handoff

- **Akcja:** utwórz plik wg `templates/handoff.md` w `docs/analizy/yyyy-mm-dd-<slug>-draft.md` (katalog utwórz, jeśli brak). Wpisz zakres, metodę, wybrane źródła, kroki ze statusem ⬜.
- **Wyjście:** plik handoff.
- **Zasada:** nazwa `-draft` do zakończenia, potem zmiana wg decyzji użytkownika.

## Krok 4 – Wykonanie kroku

- **Przed:** ustaw status kroku na 🔄 w handoff.
- **Akcja:** wykonaj checklistę kroku. Używaj wybranych narzędzi.
- **Po:** zapisz wyniki wg `templates/wyniki.md` w sekcjach handoff (źródła, wnioski, otwarte pytania). Ustaw status ✅ (lub ⏸️ / ❌ z powodem).
- **Zasada:** zapis po każdym kroku, nie w batchu na końcu.

## Krok 5 – Decyzja po kroku

- **Akcja:** krótko podsumuj wynik kroku (1–3 zdania). Zaproponuj 2–4 kolejne kroki z checklisty lub zakończenie (ask_user, enum).
- **Wyjście:** wybór użytkownika: następny krok (wróć do 4) lub krok 6.

## Krok 6 – Zakończenie

- **Akcja:** uzupełnij sekcję „Zakończenie” w handoff: podsumowanie, zalecane dalsze kroki, status ✅. Zapytaj o nazwę pliku (usuń `-draft`, czy zostaw).
- **Wyjście:** finalny handoff.

## Jak rozszerzyć

| Chcesz… | Zmień |
|---------|-------|
| nową analizę | wiersz w `analysis-catalog.md` + nowy `analyses/<id>.md` |
| nowy krok w procesie | sekcja w tym pliku + wiersz w `templates/progress.md` |
| nowe pole w wynikach | `templates/wyniki.md` |
| nową sekcję handoff | `templates/handoff.md` |

Nie zmieniaj kolejności kroków 0–6 bez aktualizacji `SKILL.md`.
