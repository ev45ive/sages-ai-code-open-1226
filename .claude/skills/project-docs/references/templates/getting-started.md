# Uruchomienie lokalne

> Ostatnio zweryfikowano: {{rrrr-mm-dd}} na {{system, wersja Node}}

## Wymagania

- {{Node.js}}
- {{inne}}

## Kroki

### 1. Instalacja zależności

```bash
{{npm install}}
```

### 2. Konfiguracja środowiska

1. Skopiuj `.env.example` do `.env`.
2. Uzupełnij wartości wg [.env.example](../.env.example). Zmienne bez wartości domyślnej są wymagane.

### 3. Baza danych

```bash
{{npx prisma migrate dev / npx prisma generate}}
{{npm run seed}}
```

Efekt: {{np. plik bazy `workshop.db` z danymi przykładowymi}}.

### 4. Uruchomienie

```bash
{{npm run dev}}
```

Aplikacja działa pod adresem: {{http://localhost:3000}}.

## Weryfikacja

- {{Co powinno być widoczne, np. strona główna z listą produktów}}.

## Znane problemy

| Objaw | Przyczyna | Rozwiązanie |
|-------|-----------|-------------|
| {{}} | {{}} | {{}} |

## Dalsze kroki

- Testy: {{komenda}}
- Lint i typy: {{npm run lint, npm run typecheck}}
- Zasady wnoszenia zmian: [CONTRIBUTING.md](../CONTRIBUTING.md)
