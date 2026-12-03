# Jak wnosić zmiany

## Start

1. Uruchom projekt wg [docs/getting-started.md](docs/getting-started.md).
2. Utwórz gałąź od {{main}}: `{{feature/krotki-opis | fix/krotki-opis}}`.

## Konwencje commitów

{{Format, np. Conventional Commits: `feat: ...`, `fix: ...`, `docs: ...`.}}

## Przed PR

```bash
{{npm run lint}}
{{npm run typecheck}}
{{npm run build}}
{{komenda testów, jeśli istnieją}}
```

## Dokumentacja w PR

- Zmiana zachowania, API, konfiguracji lub schematu wymaga aktualizacji odpowiedniego dokumentu w tym samym PR.
- Nowa zmienna środowiskowa: wpis w [.env.example](.env.example).
- Decyzja architektoniczna: nowy ADR w [docs/adr/](docs/adr/README.md).

## Przegląd kodu

- {{Kto zatwierdza, ile approve wymaganych}}.
- {{Zasady CODEOWNERS, jeśli istnieją}}.
