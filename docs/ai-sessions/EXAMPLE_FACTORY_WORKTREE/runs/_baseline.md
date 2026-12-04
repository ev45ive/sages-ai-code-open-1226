# Baseline (main @ e770806, 2026-12-04)

| Komenda | Wynik |
|---|---|
| npm run lint | ❌ 4 errors, 2 warnings — pre-existing |
| npm run typecheck | ✅ |
| npm test (vitest) | ✅ 2 files, 13 tests |
| npx playwright test | ✅ 5/5 |

## Pre-existing lint errors (not to be attributed to the factory)

- tests/e2e/fixtures.ts:25,28,31,34 — react-hooks/rules-of-hooks (Playwright fixture `use` taken for a React hook)
- .claude/skills/scenario-test-run/references/tracker.js:42,124 — warning no-unused-vars `t0`
- npm run format:check — .claude/settings.local.json (local, not tracked)
