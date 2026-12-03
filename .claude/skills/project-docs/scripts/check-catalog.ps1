<#
.SYNOPSIS
Sprawdza spójność skilla project-docs oraz indeksu ADR w repozytorium.

.DESCRIPTION
Weryfikuje, że:
- każdy wpis w doc-catalog.md ma istniejący szablon i checklistę,
- każda checklista ma wymagane sekcje,
- linki w checklistach prowadzą do istniejących plików,
- w references/ nie ma plików nieopisanych w katalogu,
- jeśli istnieje docs/adr/, każdy plik NNNN-*.md jest w indeksie README.md, a linki w indeksie działają.

.EXAMPLE
powershell -NoProfile -File .claude/skills/project-docs/scripts/check-catalog.ps1
#>
[CmdletBinding()]
param(
    [string]$SkillRoot = (Split-Path -Parent $PSScriptRoot),
    [string]$RepoRoot = (Resolve-Path (Join-Path $SkillRoot '..\..\..')).Path
)

$ErrorActionPreference = 'Stop'

# Nazwa sekcji "Źródła" zapisana kodami znaków, żeby skrypt działał w Windows PowerShell 5.1 bez BOM.
$zrodla = [string]::Concat([char]0x0179, 'r', [char]0x00F3, 'd', [char]0x0142, 'a')
$requiredSections = @('Metadane', 'Triggery', 'Procedura', $zrodla, 'Pytania', 'Komendy', 'Checklista')

$refs = Join-Path $SkillRoot 'references'
$catalogPath = Join-Path $refs 'doc-catalog.md'
$errors = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]
$referenced = New-Object System.Collections.Generic.HashSet[string]

function Get-LocalLinks([string]$text) {
    [regex]::Matches($text, '\]\(([^)\s]+)\)') |
        ForEach-Object { $_.Groups[1].Value } |
        Where-Object { $_ -notmatch '^(https?:|#|mailto:)' }
}

function Resolve-Local([string]$baseDir, [string]$link) {
    [System.IO.Path]::GetFullPath((Join-Path $baseDir ($link -replace '/', '\')))
}

$catalog = Get-Content -Path $catalogPath -Encoding UTF8
$rows = @($catalog | Where-Object { $_ -match '^\| `' })

if ($rows.Count -eq 0) { $errors.Add("Brak wierszy w doc-catalog.md") }

foreach ($row in $rows) {
    $cols = @($row.Split('|') | ForEach-Object { $_.Trim() })
    if ($cols.Count -lt 8) { $errors.Add("Wiersz katalogu ma za mało kolumn: $row"); continue }

    $id = $cols[1].Trim('`')
    $templateLinks = @(Get-LocalLinks $cols[5])
    $checklistLinks = @(Get-LocalLinks $cols[6])

    if ($templateLinks.Count -eq 0) { $errors.Add("[$id] brak szablonu w katalogu") }
    foreach ($link in $templateLinks) {
        $full = Resolve-Local $refs $link
        $referenced.Add($full) | Out-Null
        if (-not (Test-Path $full)) { $errors.Add("[$id] brak szablonu: $link") }
    }

    $checklist = Join-Path $refs "checklists\$id.md"
    if ($checklistLinks.Count -eq 0 -or -not (Test-Path $checklist)) {
        $errors.Add("[$id] brak checklisty: references\checklists\$id.md")
        continue
    }
    $referenced.Add([System.IO.Path]::GetFullPath($checklist)) | Out-Null

    $text = Get-Content -Path $checklist -Raw -Encoding UTF8
    foreach ($section in $requiredSections) {
        if ($text -notmatch "(?m)^## $([regex]::Escape($section))\s*$") {
            $errors.Add("[$id] checklista nie ma sekcji '## $section'")
        }
    }
}

# Linki w checklistach są względne do katalogu checklists/
Get-ChildItem -Path (Join-Path $refs 'checklists') -Filter '*.md' | ForEach-Object {
    $content = Get-Content -Path $_.FullName -Raw -Encoding UTF8
    foreach ($link in @(Get-LocalLinks $content)) {
        $full = Resolve-Local $_.DirectoryName $link
        if (-not (Test-Path $full)) { $errors.Add("[checklists/$($_.Name)] zepsuty link: $link") }
    }
}

# Pliki w templates/ i checklists/ bez wpisu w katalogu
foreach ($dir in 'templates', 'checklists') {
    Get-ChildItem -Path (Join-Path $refs $dir) -Filter '*.md' | ForEach-Object {
        if (-not $referenced.Contains([System.IO.Path]::GetFullPath($_.FullName))) {
            $warnings.Add("Plik nieopisany w katalogu: references\$dir\$($_.Name)")
        }
    }
}

# Indeks ADR w repozytorium
$adrDir = Join-Path $RepoRoot 'docs\adr'
if (Test-Path $adrDir) {
    $adrFiles = @(Get-ChildItem -Path $adrDir -Filter '[0-9][0-9][0-9][0-9]-*.md')
    $indexPath = Join-Path $adrDir 'README.md'

    $numbers = $adrFiles | ForEach-Object { $_.Name.Substring(0, 4) }
    $numbers | Group-Object | Where-Object { $_.Count -gt 1 } | ForEach-Object {
        $errors.Add("[adr] zduplikowany numer $($_.Name)")
    }

    if (-not (Test-Path $indexPath)) {
        $errors.Add("[adr] brak indeksu docs\adr\README.md")
    }
    else {
        $indexText = Get-Content -Path $indexPath -Raw -Encoding UTF8
        foreach ($f in $adrFiles) {
            if ($indexText -notmatch [regex]::Escape("($($f.Name))")) {
                $errors.Add("[adr] $($f.Name) nie jest w indeksie README.md")
            }
        }
        foreach ($link in @(Get-LocalLinks $indexText)) {
            if ($link -match '\.md$' -and -not (Test-Path (Resolve-Local $adrDir $link))) {
                $errors.Add("[adr] zepsuty link w indeksie: $link")
            }
        }
    }
}
else {
    $warnings.Add("Brak docs\adr - sprawdzenie indeksu ADR pominięte")
}

foreach ($w in $warnings) { Write-Host "UWAGA: $w" -ForegroundColor Yellow }
foreach ($e in $errors) { Write-Host "BŁĄD: $e" -ForegroundColor Red }

if ($errors.Count -gt 0) {
    Write-Host "Znaleziono błędy: $($errors.Count)" -ForegroundColor Red
    exit 1
}
Write-Host "OK: katalog, szablony, checklisty i indeks ADR są spójne ($($rows.Count) typów)." -ForegroundColor Green
exit 0
