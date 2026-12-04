// Run-level commands of the feature factory.
// Usage:
//   node scripts/factory/run.mjs init <run> --spec <topic> --phase <n> [--from <ref>] [--total-usd 40] [--spec-mode szkic|interaktywny]
//   node scripts/factory/run.mjs spec <run> --brief "<text>" [--notes <file>]   spec-writer drafts the specification
//   node scripts/factory/run.mjs plan <run> [--notes <file>]      slice-planner writes design, verification plan, DAG
//   node scripts/factory/run.mjs docs <run>                       docs-writer applies documentation triggers
//   node scripts/factory/run.mjs exec <run> [--only K1,K2]        run ready slices of plan.json in DAG order
//   node scripts/factory/run.mjs board <run>                      regenerate board.md
//   node scripts/factory/run.mjs close <run>                      full regression on the integration worktree
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { runGate, writeLintBaseline } from './gate.mjs'
import {
  git,
  isMain,
  isStopped,
  logEvent,
  parseArgs,
  readJson,
  readManifest,
  runDir,
  spentUsd,
  writeJson,
  wtPathOf,
} from './lib.mjs'
import { runSlice } from './slice.mjs'

const worktree = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [path.join(import.meta.dirname, 'worktree.mjs'), ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    })
  )

const planOf = (manifest) =>
  readJson(path.join(wtPathOf(manifest.intWt), 'docs', 'factory', manifest.run, 'plan.json'), [])
const sliceResult = (run, k) => readJson(path.join(runDir(run), 'results', `${k}-slice.json`), null)

const notesBlock = (options) =>
  options.notes
    ? `\nHuman decisions and feedback to apply (authoritative):\n${readFileSync(options.notes, 'utf8')}\n`
    : ''

// Document roles run on the integration worktree; the script commits their output.
const DOC_ROLES = {
  spec: {
    role: 'spec-writer',
    commit: (m) => `Draft ${m.spec} specification`,
    prompt: (
      m,
      options
    ) => `Write or update the product specification for "${m.spec}" using the evolving-specs skill in draft mode (no questions to the user).
Files: docs/specs/${m.spec}-specyfikacja.md and docs/specs/${m.spec}-otwarte-pytania.md.
Feature brief (from the human): ${options.brief ?? '(see existing specification and notes)'}
Organise the acceptance criteria by phase as the brief says; criterion IDs K1, K2, ... are stable and never renumbered.
Unanswered product decisions go to the open-questions file as questions with options and a recommended option; mark which ones block which criteria.${notesBlock(options)}`,
  },
  plan: {
    role: 'slice-planner',
    commit: (m) => `Plan ${m.spec} phase ${m.phase} slices`,
    prompt: (
      m,
      options
    ) => `Plan phase ${m.phase} of docs/specs/${m.spec}-specyfikacja.md for factory run ${m.run} using the slice-planning skill.
Write: docs/specs/${m.spec}-technical-design.md, docs/specs/${m.spec}-plan-weryfikacji.md, docs/factory/${m.run}/plan.md, docs/factory/${m.run}/plan.json and one context pack per criterion in docs/factory/${m.run}/slices/<K>.md.
Plan only criteria of phase ${m.phase} that are not blocked by open questions; list the blocked ones in plan.md.${notesBlock(options)}`,
  },
  docs: {
    role: 'docs-writer',
    commit: (m) => `Update documentation for ${m.spec} phase ${m.phase}`,
    prompt: (
      m
    ) => `Update project documentation for the changes of factory run ${m.run}: git diff ${m.fromSha}...HEAD.
Use the project-docs skill catalog (doc-catalog.md triggers) without asking questions: apply only the updates the triggers require (e.g. schema change -> glossary/architecture). Return DONE with the list of updated files, or DONE with "no update required" and the reason.`,
  },
}

async function docRole(kind, run, options) {
  const manifest = readManifest(run)
  const spec = DOC_ROLES[kind]
  if (kind === 'spec' && manifest.specMode === 'interaktywny')
    throw new Error(
      'specMode=interaktywny: write the specification with evolving-specs in a normal session inside the integration worktree, commit it, then run "plan"'
    )
  const { runAgent } = await import('./run-agent.mjs')
  const record = runAgent({
    role: spec.role,
    run,
    wt: manifest.intWt,
    prompt: spec.prompt(manifest, options),
    attempt: Number(options.attempt ?? 1),
    commit: spec.commit(manifest),
  })
  board(run)
  return record
}

function init(run, options) {
  if (existsSync(path.join(runDir(run), 'manifest.json')))
    throw new Error(`Run ${run} already exists`)
  const from = options.from ?? git(['rev-parse', '--abbrev-ref', 'HEAD'])
  const manifest = {
    run,
    spec: options.spec,
    phase: Number(options.phase ?? 1),
    specMode: options['spec-mode'] ?? 'szkic',
    from,
    fromSha: git(['rev-parse', '--short', from]),
    branchPrefix: `factory/${run}`,
    intBranch: `factory/${run}/int`,
    intWt: `${run}-int`,
    maxFixes: 2,
    budgets: { totalUsd: Number(options['total-usd'] ?? 40) },
    createdAt: new Date().toISOString(),
  }
  if (!manifest.spec) throw new Error('--spec is required')
  writeJson(path.join(runDir(run), 'manifest.json'), manifest)
  worktree('create', manifest.intWt, '--branch', manifest.intBranch, '--base', from)
  worktree('bootstrap', manifest.intWt)
  writeLintBaseline({ run, wt: manifest.intWt })
  logEvent(run, { event: 'run-init', from, fromSha: manifest.fromSha })
  board(run)
  return manifest
}

async function exec(run, options) {
  const manifest = readManifest(run)
  const plan = planOf(manifest)
  if (!plan.length) throw new Error('plan.json missing or empty on the integration branch')
  const only = options.only ? new Set(String(options.only).split(',')) : null
  const results = []
  for (;;) {
    if (isStopped(run)) return { stopped: true, results }
    const done = new Set(
      plan.filter((item) => sliceResult(run, item.k)?.status === 'DONE').map((item) => item.k)
    )
    const ready = plan.find(
      (item) =>
        (!only || only.has(item.k)) &&
        !sliceResult(run, item.k) &&
        (item.dependsOn ?? []).every((dep) => done.has(dep))
    )
    if (!ready) break
    const result = await runSlice({ run, k: ready.k, layers: ready.layers })
    results.push(result)
    board(run)
    if (result.status !== 'DONE')
      logEvent(run, { event: 'escalation', k: ready.k, status: result.status })
  }
  board(run)
  return { results, spentUsd: spentUsd(run) }
}

// Re-opens a BLOCKED/FAILED slice: archives its result and stores the human's answer, which
// slice.mjs passes to the implementer. The slice worktree (if kept) is reused.
function retry(run, k, options) {
  if (!k) throw new Error('Usage: run.mjs retry <run> <K> [--notes <file>]')
  const resultFile = path.join(runDir(run), 'results', `${k}-slice.json`)
  if (!existsSync(resultFile)) throw new Error(`No finished slice result for ${k}`)
  renameSync(resultFile, resultFile.replace(/\.json$/, `-${Date.now()}.json`))
  if (options.notes) {
    const notes = path.join(runDir(run), 'notes', `${k}.md`)
    mkdirSync(path.dirname(notes), { recursive: true })
    copyFileSync(options.notes, notes)
  }
  logEvent(run, { event: 'retry', k, notes: Boolean(options.notes) })
  board(run)
  return { reopened: k }
}

const STATE = { DONE: '✅', BLOCKED: '⏸️', FAILED: '❌' }

function board(run) {
  const manifest = readManifest(run)
  const plan = planOf(manifest)
  const events = existsSync(path.join(runDir(run), 'events.jsonl'))
    ? readFileSync(path.join(runDir(run), 'events.jsonl'), 'utf8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line))
    : []
  const costOf = (k) =>
    events
      .filter((e) => e.k === k && e.event === 'agent-end')
      .reduce((sum, e) => sum + (e.costUsd ?? 0), 0)
  const started = (k) => events.some((e) => e.k === k && e.event === 'slice-start')
  const rows = plan.map((item) => {
    const result = sliceResult(run, item.k)
    const state = result ? STATE[result.status] : started(item.k) ? '🔄' : '⬜'
    const attempts = events.filter(
      (e) => e.k === item.k && e.event === 'agent-end' && e.role === 'implementer'
    ).length
    const note = result?.escalation || result?.reason || ''
    return `| ${item.k} | ${item.title ?? ''} | ${(item.dependsOn ?? []).join(', ')} | ${item.layers.join(', ')} | ${state} | ${attempts} | ${costOf(item.k).toFixed(2)} | ${String(note).replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 160)} |`
  })
  const text = [
    `# Tablica przebiegu ${run}`,
    '',
    `Specyfikacja: ${manifest.spec}, faza ${manifest.phase}. Gałąź integracyjna: \`${manifest.intBranch}\` (start: ${manifest.from} @ ${manifest.fromSha}).`,
    `Koszt: ${spentUsd(run).toFixed(2)} / ${manifest.budgets.totalUsd} USD. Aktualizacja: ${new Date().toISOString()}. ${isStopped(run) ? '**STOP aktywny.**' : ''}`,
    '',
    '| K | Temat | Zależy od | Warstwy | Stan | Próby | USD | Eskalacja / powód |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    'Legenda: ⬜ do zrobienia · 🔄 w toku · ✅ zrobione · ⏸️ wstrzymane (eskalacja) · ❌ nieudane',
    '',
  ].join('\n')
  writeFileSync(path.join(runDir(run), 'board.md'), text)
  return { board: path.join(runDir(run), 'board.md') }
}

async function close(run) {
  const manifest = readManifest(run)
  const gate = await runGate({
    run,
    wt: manifest.intWt,
    full: true,
    base: manifest.fromSha,
    attempt: 'close',
  })
  board(run)
  return gate
}

if (isMain(import.meta.url)) {
  const { positional, options } = parseArgs(process.argv.slice(2))
  const [command, run] = positional
  try {
    const handlers = {
      init: () => init(run, options),
      spec: () => docRole('spec', run, options),
      plan: () => docRole('plan', run, options),
      docs: () => docRole('docs', run, options),
      exec: () => exec(run, options),
      retry: () => retry(run, positional[2], options),
      board: () => board(run),
      close: () => close(run),
    }
    if (!handlers[command]) throw new Error(`Unknown command: ${command}`)
    console.log(JSON.stringify(await handlers[command](), null, 2))
  } catch (error) {
    console.log(JSON.stringify({ ok: false, error: String(error.message ?? error) }))
    process.exit(1)
  }
}
