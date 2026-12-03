# API

> Stan na: {{rrrr-mm-dd}}

## Podstawy

| Element | Wartość |
|---------|---------|
| Bazowy URL | {{np. /api}} |
| Format | {{JSON / formularze / server actions}} |
| Autoryzacja | {{np. cookie sesyjne, nagłówek Authorization}} |
| Wersjonowanie | {{np. brak / /api/v1}} |

## Format błędów

```json
{
  "error": {
    "code": "{{KOD_BLEDU}}",
    "message": "{{czytelny opis}}"
  }
}
```

| Kod HTTP | Kiedy |
|----------|-------|
| 400 | {{niepoprawne dane wejściowe}} |
| 401 | {{brak sesji}} |
| 403 | {{brak uprawnień}} |
| 404 | {{nie znaleziono}} |

## Endpointy

### `{{METODA}} {{/ścieżka}}`

- **Opis:** {{}}
- **Autoryzacja:** {{}}
- **Źródło:** `{{ścieżka pliku route handlera}}`

**Żądanie**

```json
{{przykład}}
```

**Odpowiedź (200)**

```json
{{przykład}}
```

**Błędy:** {{kody i warunki}}

## Server actions

| Akcja | Plik | Wejście | Efekt |
|-------|------|---------|-------|
| {{nazwa}} | `{{ścieżka}}` | {{}} | {{}} |
