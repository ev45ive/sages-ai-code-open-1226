#!/usr/bin/env bash
# Sprawdza spójność skilla project-docs oraz indeksu ADR w repozytorium.
# Użycie: bash .claude/skills/project-docs/scripts/check-catalog.sh
# Wymagania: bash 3.2+, grep, sed, awk, sort, uniq (Git Bash, macOS, Ubuntu).
set -u
export LC_ALL=C

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SKILL_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_ROOT="$(cd "$SKILL_ROOT/../../.." && pwd)"
REFS="$SKILL_ROOT/references"
CATALOG="$REFS/doc-catalog.md"
ADR_DIR="$REPO_ROOT/docs/adr"
ZRODLA="Źródła"

ERRORS=0
WARNINGS=0

error() { echo "BŁĄD: $*" >&2; ERRORS=$((ERRORS + 1)); }
warn() { echo "UWAGA: $*" >&2; WARNINGS=$((WARNINGS + 1)); }

# Czyta tekst ze stdin i wypisuje lokalne cele linków Markdown [tekst](cel).
# Pomija URL-e, kotwice i linki puste.
links_stdin() {
    grep -o ']([^)]*)' | sed -e 's/^](//' -e 's/)$//' -e 's/#.*$//' |
        grep -v -E '^(https?:|mailto:|$)'
}

# Lokalne linki z pliku (usuwa CR z końców linii, żeby działać z CRLF).
links_file() {
    sed 's/\r$//' "$1" | links_stdin
}

if [ ! -f "$CATALOG" ]; then
    echo "BŁĄD: brak katalogu $CATALOG" >&2
    exit 1
fi

# --- 1. Wiersze katalogu: id | ścieżka | cel | triggery | szablon | checklista ---
ROWS=0
while IFS= read -r row; do
    ROWS=$((ROWS + 1))
    id=$(printf '%s\n' "$row" | awk -F'|' '{gsub(/[ `]/, "", $2); print $2}')
    tmpl_cell=$(printf '%s\n' "$row" | awk -F'|' '{print $6}')
    check_cell=$(printf '%s\n' "$row" | awk -F'|' '{print $7}')

    tmpl_links=$(printf '%s\n' "$tmpl_cell" | links_stdin)
    if [ -z "$tmpl_links" ]; then
        error "[$id] brak szablonu w katalogu"
    fi
    while IFS= read -r link; do
        [ -z "$link" ] && continue
        if [ ! -e "$REFS/$link" ]; then
            error "[$id] brak szablonu: $link"
        fi
    done <<EOF
$tmpl_links
EOF

    checklist="$REFS/checklists/$id.md"
    if [ -z "$(printf '%s\n' "$check_cell" | links_stdin)" ] || [ ! -f "$checklist" ]; then
        error "[$id] brak checklisty: references/checklists/$id.md"
    fi
done < <(sed 's/\r$//' "$CATALOG" | grep '^| `')

if [ "$ROWS" -eq 0 ]; then
    error "Brak wierszy w doc-catalog.md"
fi

# --- 2. Wymagane sekcje w każdej checklistcie ---
for checklist in "$REFS"/checklists/*.md; do
    [ -e "$checklist" ] || continue
    name=$(basename "$checklist")
    for section in Metadane Triggery Procedura "$ZRODLA" Pytania Komendy Checklista; do
        if ! sed 's/\r$//' "$checklist" | grep -qxF "## $section"; then
            error "[checklists/$name] brak sekcji '## $section'"
        fi
    done

    # --- 3. Linki w checklistach są względne do katalogu checklists/ ---
    while IFS= read -r link; do
        [ -z "$link" ] && continue
        if [ ! -e "$(dirname "$checklist")/$link" ]; then
            error "[checklists/$name] zepsuty link: $link"
        fi
    done < <(links_file "$checklist")
done

# --- 4. Szablony i checklisty bez wpisu w katalogu ---
for dir in templates checklists; do
    for file in "$REFS/$dir"/*.md; do
        [ -e "$file" ] || continue
        name=$(basename "$file")
        if ! grep -qF "$dir/$name" "$CATALOG"; then
            warn "Plik nieopisany w katalogu: references/$dir/$name"
        fi
    done
done

# --- 5. Indeks ADR w repozytorium (jeśli katalog istnieje) ---
if [ -d "$ADR_DIR" ]; then
    INDEX="$ADR_DIR/README.md"
    if [ ! -f "$INDEX" ]; then
        error "[adr] brak indeksu docs/adr/README.md"
    fi

    NUMS=""
    for file in "$ADR_DIR"/[0-9][0-9][0-9][0-9]-*.md; do
        [ -e "$file" ] || continue
        name=$(basename "$file")
        NUMS="$NUMS${name%%-*}"$'\n'
        if [ -f "$INDEX" ] && ! grep -qF "($name)" "$INDEX"; then
            error "[adr] $name nie jest w indeksie README.md"
        fi
    done

    DUPS=$(printf '%s' "$NUMS" | sort | uniq -d)
    while IFS= read -r num; do
        [ -z "$num" ] && continue
        error "[adr] zduplikowany numer $num"
    done <<EOF
$DUPS
EOF

    if [ -f "$INDEX" ]; then
        while IFS= read -r link; do
            [ -z "$link" ] && continue
            case "$link" in
                *.md)
                    if [ ! -e "$ADR_DIR/$link" ]; then
                        error "[adr] zepsuty link w indeksie: $link"
                    fi
                    ;;
            esac
        done < <(links_file "$INDEX")
    fi
else
    warn "Brak docs/adr - sprawdzenie indeksu ADR pominięte"
fi

if [ "$ERRORS" -gt 0 ]; then
    echo "Znaleziono błędy: $ERRORS (ostrzeżenia: $WARNINGS)" >&2
    exit 1
fi
echo "OK: katalog, szablony, checklisty i indeks ADR są spójne ($ROWS typów, ostrzeżenia: $WARNINGS)."
exit 0
