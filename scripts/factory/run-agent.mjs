// Runs one factory agent headless inside a worktree and records a structured result.
// Usage: node scripts/factory/run-agent.mjs <role> --run <run> --wt <name> --prompt-file <file>
//          [--k K1] [--attempt 1] [--resume <sessionId>] [--budget <usd>] [--commit "<message>"]
import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import {
  commitAll,
  isMain,
  isStopped,
  logEvent,
  parseArgs,
  readManifest,
  runDir,
  spentUsd,
  writeJson,
  wtPathOf,
} from './lib.mjs'

const DEFAULT_BUDGET_USD = {
  implementer: 4,
  'ac-verifier': 2,
  'spec-writer': 2,
  'slice-planner': 3,
}

export function runAgent({
  role,
  run,
  wt,
  prompt,
  k = '',
  attempt = 1,
  resume,
  budget,
  commit,
  timeoutMin = 45,
}) {
  const cwd = wtPathOf(wt)
  if (!existsSync(cwd)) throw new Error(`No worktree: ${cwd}`)
  if (isStopped(run)) throw new Error('STOP file present')
  const manifest = readManifest(run)
  const spent = spentUsd(run)
  if (manifest.budgets?.totalUsd && spent >= manifest.budgets.totalUsd)
    throw new Error(`Run budget exhausted: ${spent.toFixed(2)} / ${manifest.budgets.totalUsd} USD`)

  const sessionId = resume ?? randomUUID()
  const maxBudget = budget ?? manifest.budgets?.perCallUsd?.[role] ?? DEFAULT_BUDGET_USD[role] ?? 1
  const schema = readFileSync(path.join(cwd, '.claude/factory/result.schema.json'), 'utf8')
  const args = [
    '-p',
    '--agent',
    role,
    '--settings',
    path.join(cwd, '.claude/factory/settings.worker.json'),
    '--permission-mode',
    'dontAsk',
    '--strict-mcp-config',
    '--output-format',
    'json',
    '--json-schema',
    schema,
    '--max-budget-usd',
    String(maxBudget),
    '-n',
    `factory-${run}-${k || role}-${role}`,
    ...(resume ? ['--resume', resume] : ['--session-id', sessionId]),
  ]
  const header = `Factory run: ${run}. Role: ${role}. Criterion: ${k || '-'}. Attempt: ${attempt}.\n\n`
  const started = Date.now()
  logEvent(run, { event: 'agent-start', role, k, attempt, sessionId })
  const proc = spawnSync('claude', args, {
    cwd,
    input: header + prompt,
    env: { ...process.env, FACTORY_ROLE: role, FACTORY_RUN: run, E2E_HEADLESS: '1' },
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: timeoutMin * 60_000,
  })

  let raw = {}
  try {
    raw = JSON.parse(proc.stdout)
  } catch {
    raw = { is_error: true, result: `${proc.stdout ?? ''}${proc.stderr ?? ''}`.slice(-3000) }
  }
  const output = raw.structured_output ?? {
    result: 'FAILED',
    k,
    summary: 'agent returned no structured result',
    evidence: String(raw.result ?? '').slice(-2000),
    feedback: '',
    escalation: '',
    files: [],
  }
  const record = {
    role,
    run,
    k,
    attempt,
    sessionId: raw.session_id ?? sessionId,
    costUsd: raw.total_cost_usd ?? 0,
    turns: raw.num_turns ?? 0,
    durationMs: Date.now() - started,
    isError: Boolean(raw.is_error) || proc.status !== 0,
    subtype: raw.subtype,
    denials: (raw.permission_denials ?? []).map(
      (d) => `${d.tool_name}: ${JSON.stringify(d.tool_input).slice(0, 120)}`
    ),
    output,
  }
  if (commit && ['DONE', 'GREEN', 'PASS'].includes(output.result)) {
    const subject = typeof commit === 'string' ? commit : `${k ? `${k}: ` : ''}${output.summary}`
    record.commit = commitAll(cwd, subject)
  }
  writeJson(path.join(runDir(run), 'results', `${k || 'run'}-${role}-a${attempt}.json`), record)
  logEvent(run, {
    event: 'agent-end',
    role,
    k,
    attempt,
    result: output.result,
    costUsd: record.costUsd,
    commit: record.commit,
  })
  return record
}

if (isMain(import.meta.url)) {
  const { positional, options } = parseArgs(process.argv.slice(2))
  try {
    const record = runAgent({
      role: positional[0],
      run: options.run,
      wt: options.wt,
      prompt: readFileSync(options['prompt-file'], 'utf8'),
      k: options.k,
      attempt: Number(options.attempt ?? 1),
      resume: options.resume,
      budget: options.budget ? Number(options.budget) : undefined,
      commit: options.commit,
    })
    console.log(JSON.stringify(record, null, 2))
  } catch (error) {
    console.log(JSON.stringify({ ok: false, error: String(error.message ?? error) }))
    process.exit(1)
  }
}
