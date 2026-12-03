# Zmienne środowiskowe

Plik `.env.example` ma dla każdej zmiennej komentarz powyżej wpisu w formacie:

```dotenv
# {{Opis: co robi zmienna. Wymagana w dev / prod / opcjonalna. Dozwolone wartości.}}
{{NAZWA}}="{{wartość przykładowa lub pusta, bez sekretu}}"
```

## Zasady

- Wartości sekretów są puste albo mają placeholder typu `generate-with-...`. Nigdy prawdziwe klucze.
- Jedna zmienna = jeden wpis z komentarzem.
- Kolejność grupowania: baza, sesja/bezpieczeństwo, integracje, tryb pracy, inne.

## Przykład (wzorzec)

```dotenv
# Adres bazy SQLite. Wymagana. Ścieżka względem katalogu projektu.
DATABASE_URL="file:./workshop.db"

# Sekret do podpisywania sesji. Wymagany. Wygeneruj: npm run workshop:setup
SESSION_SECRET="generate-with-npm-run-workshop-setup"
```
