// Run: node --test scripts/factory/test
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

const guard = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../.claude/hooks/factory-guard.mjs'
)

let home, wt, outside

before(() => {
  home = mkdtempSync(path.join(tmpdir(), 'factory-guard-'))
  wt = path.join(home, 'wt', 'run1-k1')
  outside = path.join(home, 'main')
  mkdirSync(path.join(wt, 'tests', 'e2e'), { recursive: true })
  mkdirSync(path.join(home, 'runs', 'run1'), { recursive: true })
  mkdirSync(outside, { recursive: true })
  writeFileSync(
    path.join(wt, 'tests', 'e2e', 'fav.spec.ts'),
    "test('K1: adds favorite', async () => {})\n"
  )
})
after(() => rmSync(home, { recursive: true, force: true }))

function runGuard({ role, cwd = wt, tool, input, run = 'run1' }) {
  const env = { ...process.env, FACTORY_HOME: home, FACTORY_RUN: run }
  if (role) env.FACTORY_ROLE = role
  else delete env.FACTORY_ROLE
  const result = spawnSync(process.execPath, [guard], {
    input: JSON.stringify({ cwd, tool_name: tool, tool_input: input }),
    env,
    encoding: 'utf8',
  })
  return { code: result.status, stderr: result.stderr }
}

const edit = (file_path, old_string = 'a', new_string = 'b') => ({
  file_path,
  old_string,
  new_string,
})

describe('factory-guard', () => {
  test('passes through human sessions (no FACTORY_ROLE)', () => {
    assert.equal(
      runGuard({ cwd: outside, tool: 'Edit', input: edit('docs/specs/x-specyfikacja.md') }).code,
      0
    )
  })

  test('implementer may edit app code and tests', () => {
    assert.equal(
      runGuard({ role: 'implementer', tool: 'Edit', input: edit('lib/actions/favorites.ts') }).code,
      0
    )
    assert.equal(
      runGuard({ role: 'implementer', tool: 'Edit', input: edit('tests/e2e/fav.spec.ts') }).code,
      0
    )
  })

  test('implementer may not edit specs, status, factory config or env', () => {
    for (const file of [
      'docs/specs/ulubione-specyfikacja.md',
      'docs/specs/ulubione-status-ac.md',
      '.claude/settings.json',
      'scripts/factory/gate.mjs',
      'package.json',
      '.env',
    ])
      assert.equal(runGuard({ role: 'implementer', tool: 'Edit', input: edit(file) }).code, 2, file)
  })

  test('blocks writes outside the worktree', () => {
    const r = runGuard({
      role: 'implementer',
      tool: 'Write',
      input: { file_path: path.join(outside, 'x.ts'), content: '' },
    })
    assert.equal(r.code, 2)
    assert.match(r.stderr, /outside the workspace/)
  })

  test('workers must run inside a factory worktree', () => {
    assert.equal(
      runGuard({ role: 'implementer', cwd: outside, tool: 'Bash', input: { command: 'npm test' } })
        .code,
      2
    )
  })

  test('blocks .skip/.only and removal of criterion tests', () => {
    const file = 'tests/e2e/fav.spec.ts'
    assert.equal(
      runGuard({ role: 'implementer', tool: 'Edit', input: edit(file, 'x', "test.skip('y', f)") })
        .code,
      2
    )
    assert.equal(
      runGuard({
        role: 'implementer',
        tool: 'Edit',
        input: edit(file, "'K1: adds favorite'", "'adds'"),
      }).code,
      2
    )
    assert.equal(
      runGuard({
        role: 'implementer',
        tool: 'Write',
        input: { file_path: file, content: '// emptied' },
      }).code,
      2
    )
    const kept = "test('K1: adds favorite', async () => { expect(1).toBe(1) })\n"
    assert.equal(
      runGuard({ role: 'implementer', tool: 'Write', input: { file_path: file, content: kept } })
        .code,
      0
    )
  })

  test('role path allow-lists', () => {
    assert.equal(
      runGuard({ role: 'ac-verifier', tool: 'Edit', input: edit('lib/actions/favorites.ts') }).code,
      2
    )
    assert.equal(
      runGuard({
        role: 'ac-verifier',
        tool: 'Write',
        input: { file_path: 'docs/factory/run1/slices/K1.md', content: '' },
      }).code,
      0
    )
    assert.equal(
      runGuard({
        role: 'spec-writer',
        tool: 'Write',
        input: { file_path: 'docs/specs/ulubione-specyfikacja.md', content: '' },
      }).code,
      0
    )
    assert.equal(
      runGuard({
        role: 'spec-writer',
        tool: 'Write',
        input: { file_path: 'docs/specs/ulubione-status-ac.md', content: '' },
      }).code,
      2
    )
    assert.equal(
      runGuard({
        role: 'slice-planner',
        tool: 'Write',
        input: { file_path: 'docs/specs/ulubione-technical-design.md', content: '' },
      }).code,
      0
    )
    assert.equal(
      runGuard({
        role: 'slice-planner',
        tool: 'Write',
        input: { file_path: 'docs/specs/ulubione-specyfikacja.md', content: '' },
      }).code,
      2
    )
  })

  test('docs-writer may edit project docs but not specs, factory docs or code', () => {
    const write = (file_path) =>
      runGuard({ role: 'docs-writer', tool: 'Write', input: { file_path, content: '' } }).code
    assert.equal(write('docs/architecture.md'), 0)
    assert.equal(write('README.md'), 0)
    assert.equal(write('docs/specs/ulubione-specyfikacja.md'), 2)
    assert.equal(write('docs/factory/run1/report.md'), 2)
    assert.equal(write('lib/db.ts'), 2)
  })

  test('orchestrator may write run state next to the repo but not code', () => {
    const state = path.join(home, 'runs', 'run1', 'board.md')
    assert.equal(
      runGuard({
        role: 'orchestrator',
        cwd: outside,
        tool: 'Write',
        input: { file_path: state, content: '' },
      }).code,
      0
    )
    assert.equal(
      runGuard({ role: 'orchestrator', cwd: outside, tool: 'Edit', input: edit('lib/db.ts') }).code,
      2
    )
  })

  test('worker command deny-list', () => {
    for (const command of [
      'git commit -m x',
      'git push',
      'npm install zod',
      'npx prisma db push',
      'npm run seed',
      'rm -rf node_modules',
    ])
      assert.equal(
        runGuard({ role: 'implementer', tool: 'Bash', input: { command } }).code,
        2,
        command
      )
    for (const command of [
      'npm run lint',
      'npx vitest run tests/integration',
      'git diff',
      'node scripts/factory/db-sync.mjs .',
    ])
      assert.equal(
        runGuard({ role: 'implementer', tool: 'Bash', input: { command } }).code,
        0,
        command
      )
  })

  test('STOP file halts every factory role', () => {
    writeFileSync(path.join(home, 'runs', 'run1', 'STOP'), '')
    const r = runGuard({ role: 'implementer', tool: 'Bash', input: { command: 'npm run lint' } })
    rmSync(path.join(home, 'runs', 'run1', 'STOP'))
    assert.equal(r.code, 2)
    assert.match(r.stderr, /STOP/)
  })
})
