# Szablon: progress (statusy kroków)

Używany w sekcji „Kroki i postęp” handoff. Jedna tabela, jeden wiersz na krok.

## Legenda

| Emoji | Status | Kiedy |
|-------|--------|-------|
| ⬜ | do zrobienia | krok jeszcze nie rozpoczęty |
| 🔄 | w trakcie | ustaw przed wykonaniem kroku |
| ✅ | zrobione | wyniki zapisane w handoff |
| ⏸️ | wstrzymane | czeka na decyzję użytkownika (podaj powód w wynikach) |
| ❌ | nie udało się | podaj przyczynę i propozycję obejścia |

## Zasady

- Co najwyżej jeden krok 🔄 naraz.
- Zmiana statusu na ✅ tylko po zapisie wyników (`wyniki.md`).
- Nowy krok = nowy wiersz z kolejnym numerem; nie przenumerowuj zrobionych.

## Szablon tabeli

```markdown
| # | Krok | Status |
|---|------|--------|
| 0 | Ustalenie metody i zakresu z użytkownikiem | ✅ |
| 1 | {{krok}} | 🔄 |
| 2 | {{krok}} | ⬜ |
```
