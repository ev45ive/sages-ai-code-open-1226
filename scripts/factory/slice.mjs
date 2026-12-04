// Full deterministic pipeline of one slice (criterion):
// worktree -> implementer -> commit -> gate (+mutation) -> ac-verifier -> integrate -> cleanup,
// with up to manifest.maxFixes fix rounds. Agents decide; this script sequences and records.
// Usage: node scripts/factory/slice.mjs --run <run> --k K1 [--layers integration,e2e]
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { runGate } from './gate.mjs'
import { integrate } from './integrate.mjs'
import {
  isMain,
  logEvent,
  parseArgs,
  readJson,
  readManifest,
  runDir,
  writeJson,
  wtPathOf,
} from './lib.mjs'
import { runAgent } from './run-agent.mjs'

const worktree = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [path.join(import.meta.dirname, 'worktree.mjs'), ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    })
  )

const implementerPrompt = ({
  manifest,
  run,
  k,
  layers,
  feedback,
  notes,
}) => `Implement criterion ${k} of the specification docs/specs/${manifest.spec}-specyfikacja.md (phase ${manifest.phase}) in this worktree.
Use the implementation skill in factory mode (tryb=fabryka).
Context pack and journal: docs/factory/${run}/slices/${k}.md. Read it first and append your journal section there.
Required test layers: ${layers.join(', ')}. Every test you add for this criterion must have a name starting with "${k}: ".
Do not commit; the factory commits your changes when you return GREEN.
${notes ? `\nHuman decisions for this slice (authoritative, answer to an earlier escalation):\n${notes}\n` : ''}${feedback ? `\nThe previous attempt was rejected. Address this feedback first:\n${feedback}\n` : ''}`

const verifierPrompt = ({
  manifest,
  run,
  k,
  layers,
  gate,
}) => `Verify criterion ${k} of docs/specs/${manifest.spec}-specyfikacja.md using the ac-verification skill.
Changes under review: git diff ${manifest.intBranch}...HEAD (implementer journal: docs/factory/${run}/slices/${k}.md).
Required test layers: ${layers.join(', ')}.
The deterministic gate already passed (lint vs baseline, typecheck, format, test integrity, criterion tests, regression, mutation):
${gate.checks.map((c) => `- ${c.name}: ${c.ok ? 'ok' : 'FAILED'}`).join('\n')}
Append your verdict section to docs/factory/${run}/slices/${k}.md.`

const gateFeedback = (gate) =>
  gate.checks
    .filter((check) => !check.ok)
    .map((check) => `Gate check "${check.name}" failed:\n${check.detail}`)
    .join('\n\n')

export async function runSlice({ run, k, layers: layersArg }) {
  const manifest = readManifest(run)
  const plan = readJson(
    path.join(wtPathOf(manifest.intWt), 'docs', 'factory', run, 'plan.json'),
    []
  )
  const layers = layersArg ?? plan.find((item) => item.k === k)?.layers
  if (!layers?.length) throw new Error(`No test layers for ${k} (plan.json or --layers)`)

  const wt = `${run}-${k.toLowerCase()}`
  const finish = (status, extra = {}) => {
    const summary = { run, k, status, ...extra }
    writeJson(path.join(runDir(run), 'results', `${k}-slice.json`), summary)
    logEvent(run, { event: 'slice-end', k, status, reason: extra.reason })
    if (status === 'DONE') worktree('remove', wt)
    return summary
  }

  logEvent(run, { event: 'slice-start', k, layers })
  // An existing worktree (e.g. after a BLOCKED answer) is reused as is.
  if (!existsSync(wtPathOf(wt))) {
    worktree(
      'create',
      wt,
      '--branch',
      `${manifest.branchPrefix}/${k}`,
      '--base',
      manifest.intBranch
    )
    worktree('bootstrap', wt)
  }

  const notesFile = path.join(runDir(run), 'notes', `${k}.md`)
  const notes = existsSync(notesFile) ? readFileSync(notesFile, 'utf8') : ''
  let feedback = ''
  let session
  const maxAttempts = 1 + (manifest.maxFixes ?? 2)
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const impl = runAgent({
      role: 'implementer',
      run,
      wt,
      k,
      attempt,
      resume: session,
      prompt: implementerPrompt({ manifest, run, k, layers, feedback, notes }),
      commit: true,
    })
    session = impl.sessionId
    if (impl.output.result === 'BLOCKED')
      return finish('BLOCKED', { reason: 'implementer', escalation: impl.output.escalation })
    if (impl.output.result !== 'GREEN') {
      feedback = `Your previous run ended with ${impl.output.result}: ${impl.output.evidence}`
      continue
    }

    const gate = await runGate({ run, wt, k, layers, mutation: true, attempt })
    if (!gate.ok) {
      feedback = gateFeedback(gate)
      continue
    }

    const verdict = runAgent({
      role: 'ac-verifier',
      run,
      wt,
      k,
      attempt,
      prompt: verifierPrompt({ manifest, run, k, layers, gate }),
      commit: `${k}: Record verification verdict`,
    })
    if (verdict.output.result === 'BLOCKED')
      return finish('BLOCKED', { reason: 'verifier', escalation: verdict.output.escalation })
    if (verdict.output.result !== 'PASS') {
      feedback = `The independent verifier rejected the slice:\n${verdict.output.feedback || verdict.output.evidence}`
      continue
    }

    const merged = await integrate({ run, k, layers, verdict })
    if (merged.ok) return finish('DONE', { attempts: attempt, commit: merged.commit })
    return finish('FAILED', {
      reason: `integration: ${merged.reason}`,
      detail: merged.detail ?? merged.gate,
    })
  }
  return finish('FAILED', { reason: `no PASS after ${maxAttempts} attempts`, feedback })
}

if (isMain(import.meta.url)) {
  const { options } = parseArgs(process.argv.slice(2))
  try {
    const result = await runSlice({
      run: options.run,
      k: options.k,
      layers: options.layers?.split(','),
    })
    console.log(JSON.stringify(result, null, 2))
    process.exit(result.status === 'DONE' ? 0 : 1)
  } catch (error) {
    console.log(JSON.stringify({ ok: false, error: String(error.message ?? error) }))
    process.exit(1)
  }
}
