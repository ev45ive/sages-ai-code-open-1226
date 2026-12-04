// Deterministic quality gate for a factory worktree.
// Usage:
//   node scripts/factory/gate.mjs baseline --run <run> --wt <name>      (lint baseline of the run)
//   node scripts/factory/gate.mjs check --run <run> --wt <name> --k K1 --layers integration,e2e
//        [--base <ref>] [--mutation] [--full] [--attempt 1]
import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { createConnection } from 'node:net'
import path from 'node:path'
import {
  attempt as exec,
  factoryHome,
  git,
  isMain,
  logEvent,
  parseArgs,
  readJson,
  readManifest,
  runDir,
  writeJson,
  wtPathOf,
} from './lib.mjs'

const lintSignature = (cwd) => {
  const result = exec('npx eslint -f json .', { cwd })
  const counts = {}
  for (const file of JSON.parse(result.stdout || '[]')) {
    const rel = path.relative(cwd, file.filePath).split(path.sep).join('/')
    for (const msg of file.messages.filter((m) => m.severity === 2)) {
      const key = `${rel}|${msg.ruleId}`
      counts[key] = (counts[key] ?? 0) + 1
    }
  }
  return counts
}

const portBusy = (port) =>
  Promise.all(
    ['127.0.0.1', '::1'].map(
      (host) =>
        new Promise((resolve) => {
          const socket = createConnection({ host, port }, () => {
            socket.destroy()
            resolve(true)
          })
          socket.on('error', () => resolve(false))
        })
    )
  ).then((results) => results.some(Boolean))

const portOf = (wt) => readJson(path.join(factoryHome(), 'ports.json'), {})[wt]

// git grep without a shell (cmd.exe quoting); exit 1 just means "no match".
const gitGrep = (cwd, args) => spawnSync('git', ['grep', ...args], { cwd, encoding: 'utf8' })

const kTitlesAt = (cwd, ref) =>
  new Set(
    gitGrep(cwd, ['-h', '-o', '-E', 'K[0-9]+:[^\'"`]*', ref, '--', 'tests'])
      .stdout.split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  )

const testsFor = (cwd, k, dir) =>
  gitGrep(cwd, ['-l', '-E', `['"\`]${k}:`, 'HEAD', '--', dir]).status === 0

export async function runGate({
  run,
  wt,
  k,
  layers = [],
  base,
  mutation = false,
  full = false,
  attempt = 1,
}) {
  const cwd = wtPathOf(wt)
  const manifest = readManifest(run)
  const baseRef = base ?? manifest.intBranch
  const checks = []
  const add = (name, ok, detail = '', ms = 0) =>
    checks.push({ name, ok, detail: String(detail).slice(-2500), ms })

  // Lint: no new errors compared with the run baseline (per file and rule).
  const baseline = readJson(path.join(runDir(run), 'baseline-lint.json'), {})
  const now = lintSignature(cwd)
  const newErrors = Object.entries(now).filter(([key, count]) => count > (baseline[key] ?? 0))
  add(
    'lint',
    newErrors.length === 0,
    newErrors.map(([key, count]) => `${key} x${count}`).join('\n')
  )

  const tsc = exec('npx tsc --noEmit', { cwd })
  add('typecheck', tsc.ok, tsc.tail, tsc.ms)

  const changed = git(['diff', '--name-status', `${baseRef}...HEAD`], cwd)
    .split('\n')
    .filter(Boolean)
  const changedFiles = changed.map((line) => line.split('\t').at(-1))
  const formattable = changedFiles.filter(
    (file) =>
      /\.(tsx?|css|html)$/.test(file) && !changed.find((l) => l.startsWith('D') && l.endsWith(file))
  )
  if (formattable.length) {
    const fmt = exec(`npx prettier --check ${formattable.map((f) => `"${f}"`).join(' ')}`, { cwd })
    add('format', fmt.ok, fmt.tail, fmt.ms)
  }

  // Integrity: specs untouched, no deleted test files, no criterion test removed or renamed.
  const specEdits = changedFiles.filter((file) => /^docs\/specs\/.+-specyfikacja\.md$/.test(file))
  const deletedTests = changed.filter((line) => line.startsWith('D') && /\ttests\//.test(line))
  const kept = kTitlesAt(cwd, 'HEAD')
  const removedTitles = [...kTitlesAt(cwd, baseRef)].filter((title) => !kept.has(title))
  const focusOrSkip = git(['diff', '-U0', `${baseRef}...HEAD`, '--', 'tests'], cwd)
    .split('\n')
    .filter(
      (line) => line.startsWith('+') && /\b(test|it|describe)\.(skip|only|fixme)\s*\(/.test(line)
    )
  const problems = [...specEdits, ...deletedTests, ...removedTitles, ...focusOrSkip]
  add('integrity', problems.length === 0, problems.join('\n'))

  const wantIntegration = layers.includes('integration') || layers.includes('unit')
  const wantE2e = layers.includes('e2e')
  if (k && wantIntegration)
    add(
      'tests-exist:integration',
      testsFor(cwd, k, 'tests/integration'),
      `no '${k}:' test in tests/integration`
    )
  if (k && wantE2e)
    add('tests-exist:e2e', testsFor(cwd, k, 'tests/e2e'), `no '${k}:' test in tests/e2e`)

  const vitest = exec(full || !k ? 'npm test' : `npm test -- -t "${k}:"`, { cwd })
  add(full ? 'vitest:full' : 'vitest', vitest.ok, vitest.tail, vitest.ms)
  if (!full && k) {
    const regression = exec('npm test', { cwd })
    add('vitest:regression', regression.ok, regression.tail, regression.ms)
  }

  const runE2e = async (grep) => {
    const port = portOf(wt)
    if (!port) return { ok: false, tail: `no port registered for ${wt}`, ms: 0 }
    if (await portBusy(port))
      return { ok: false, tail: `port ${port} is busy; refusing to reuse a foreign server`, ms: 0 }
    const seed = exec(`node "${path.join(cwd, 'scripts/factory/db-sync.mjs')}" . --seed-only`, {
      cwd,
    })
    if (!seed.ok) return seed
    return exec(`npx playwright test${grep ? ` --grep "${grep}"` : ''}`, {
      cwd,
      env: { E2E_HEADLESS: '1' },
    })
  }
  if (full) {
    const e2e = await runE2e()
    add('e2e:full', e2e.ok, e2e.tail, e2e.ms)
  } else if (k && wantE2e) {
    const e2e = await runE2e(`${k}:`)
    add('e2e', e2e.ok, e2e.tail, e2e.ms)
  }

  // Mutation: revert production changes (keep tests, schema and docs); criterion tests must fail.
  if (mutation && k && checks.every((check) => check.ok)) {
    const production = changed
      .filter((line) => !/\t(tests|prisma|docs)\//.test(line))
      .map((line) => ({ status: line[0], file: line.split('\t').at(-1) }))
    // Behaviour already delivered by an earlier slice: a test-only slice is valid; the verifier
    // judges whether the test proves the criterion.
    if (!production.length)
      add(
        'mutation',
        true,
        'skipped: test-only slice (no production change; behaviour already present)'
      )
    else {
      for (const { status, file } of production) {
        // Added files are restored by the reset below because they are tracked at HEAD.
        if (status === 'A') rmSync(path.join(cwd, file), { force: true })
        else exec(`git checkout ${baseRef} -- "${file}"`, { cwd })
      }
      const killed = []
      if (wantIntegration) killed.push(!exec(`npm test -- -t "${k}:"`, { cwd }).ok)
      if (wantE2e) killed.push(!(await runE2e(`${k}:`)).ok)
      git(['reset', '-q', '--hard', 'HEAD'], cwd)
      add(
        'mutation',
        killed.length > 0 && killed.every(Boolean),
        killed.every(Boolean)
          ? 'criterion tests fail without the change'
          : 'a criterion test still passes without the production change'
      )
    }
  }

  const report = { run, wt, k, attempt, ok: checks.every((check) => check.ok), checks }
  writeJson(
    path.join(runDir(run), 'results', `${k || 'run'}-gate${full ? '-full' : ''}-a${attempt}.json`),
    report
  )
  logEvent(run, {
    event: 'gate',
    k,
    attempt,
    ok: report.ok,
    failed: checks.filter((c) => !c.ok).map((c) => c.name),
  })
  return report
}

export function writeLintBaseline({ run, wt }) {
  const signature = lintSignature(wtPathOf(wt))
  writeJson(path.join(runDir(run), 'baseline-lint.json'), signature)
  return signature
}

if (isMain(import.meta.url)) {
  const { positional, options } = parseArgs(process.argv.slice(2))
  try {
    const result =
      positional[0] === 'baseline'
        ? writeLintBaseline({ run: options.run, wt: options.wt })
        : await runGate({
            run: options.run,
            wt: options.wt,
            k: options.k,
            layers: String(options.layers ?? '')
              .split(',')
              .filter(Boolean),
            base: options.base,
            mutation: Boolean(options.mutation),
            full: Boolean(options.full),
            attempt: Number(options.attempt ?? 1),
          })
    console.log(JSON.stringify(result, null, 2))
    process.exit(result.ok === false ? 1 : 0)
  } catch (error) {
    console.log(JSON.stringify({ ok: false, error: String(error.message ?? error) }))
    process.exit(1)
  }
}
