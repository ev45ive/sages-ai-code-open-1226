# Szablon: wyniki kroku

Zapisz po każdym kroku, przed zmianą statusu na ✅. Dopisuj do odpowiednich sekcji handoff.

## Sekcja „Mapa / wyniki”

Dla analiz strukturalnych użyj tabeli. Kolumny dopasuj do analizy (przykład z mapy tras):

```markdown
| Element | Plik | Typ | Ochrona | Zależności | Wpływ na dane |
|---------|------|-----|---------|------------|---------------|
| {{element}} | [plik](../../sciezka/plik.ts) | {{server/client}} | {{brak/proxy/layout}} | {{lista}} | {{odczyt/zapis/brak}} |
```

## Sekcja „Źródła użyte”

Jeden wpis na źródło. Format: `ścieżka : linie, nazwa zasobu/narzędzia`.

```markdown
- [sciezka/plik.ts](../../sciezka/plik.ts) : 10–18 — {{nazwa funkcji/zasobu}}
- {{narzędzie}} ({{polecenie lub zapytanie}})
```

Linki względne od pliku handoff. Wpisy z narzędzi (glob, grep, git) opisz zapytaniem.

## Sekcja „Wnioski”

- Jeden wniosek = jedno zdanie z odniesieniem do źródła (`plik : linia`).
- Oznacz ryzyko lub luki wprost (np. „brak sprawdzenia właściciela”).

## Sekcja „Otwarte pytania”

- Pytanie + kto może odpowiedzieć (użytkownik / zespół / kod / dane).
- Usuń pytanie, gdy zostało rozstrzygnięte; zapisz odpowiedź w wnioskach.

## Sekcja „Propozycje do zapisu”

Przed zapisem pokaż użytkownikowi proponowaną treść (multi ask), a dopiero potem zapisz. Ta sekcja nie jest trwałą częścią handoff.
