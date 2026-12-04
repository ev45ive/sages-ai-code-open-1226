# Dokumentacja (`docs/`)

Typy dokumentów, ścieżki i triggery aktualizacji: [doc-catalog.md](../skills/project-docs/references/doc-catalog.md). Pracę prowadzi skill [project-docs](../skills/project-docs/SKILL.md).

| Ścieżka | Typ |
|---------|-----|
| `README.md`, `CONTRIBUTING.md`, `.env.example` | Katalog skilla (poza `docs/`) |
| `docs/getting-started.md`, `architecture.md`, `api.md`, `glossary.md` | Katalog skilla |
| `docs/adr/NNNN-<slug>.md` + `docs/adr/README.md` | ADR + indeks |

## Katalogi robocze

Poza katalogiem skilla; konwencja nazewnicza wg istniejących plików.

| Katalog | Zawartość | Nazewnictwo |
|---------|-----------|-------------|
| `docs/analizy/` | Wyniki analizy projektu | `YYYY-MM-DD-<slug>.md` (w trakcie: `-draft.md`) |
| `docs/notatki/` | Notatki robocze | `<temat>.md` |
| `docs/prompts/` | Prompty | `<temat>.md` |
| `docs/specs/` | Specyfikacje funkcji i dokumenty towarzyszące | `<temat>-specyfikacja.md`; pozostałe przyrostki: [specs.md](../rules/specs.md) |
| `docs/ai-sessions/` | Zapisy sesji AI | `YYYY-MM-DD_HH-MM-SSZ-<slug>.md` |
| `docs/factory/` | Plan i plastry przebiegów feature factory ([factory.md](factory.md)) | `<run>/plan.md`, `<run>/plan.json`, `<run>/slices/<K>.md` |

## Zasady

- Dokumenty po polsku. Wartości sekretów nie trafiają do dokumentów (tylko nazwa, opis, format).
