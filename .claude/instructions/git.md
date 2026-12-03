# Zasady git

## Minimalny git flow

1. `main` jest stabilna. Zmiany rób na gałęzi `<typ>/<krótki-opis>` (`feat`, `fix`, `docs`, `chore`).
2. Commituj małymi, spójnymi krokami.
3. Przed scaleniem przejdź [definition-of-done.md](definition-of-done.md) (dla zmian w kodzie).
4. Scalaj do `main` przez Pull Request, po review.
5. Po scaleniu usuń gałąź.

## Zasady

- Commity: po angielsku, tryb rozkazujący, krótki temat.
- Commit tylko na prośbę użytkownika. Na końcu wiadomości dodaj trailer narzędzia, którego używasz:
  - Claude: `Co-Authored-By: Claude <model> <noreply@anthropic.com>`
  - Copilot: `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`
- Push i operacje na zdalnym repo tylko za zgodą. Bez `push --force` i przepisywania historii.
- Nie commituj sekretów: `.env*` (poza `.env.example`) i `*.db` są w [.gitignore](../../.gitignore).
