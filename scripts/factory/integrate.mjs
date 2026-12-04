// Merges a verified slice into the run's integration worktree, re-gates it and records the
// criterion status. This script is the only writer of <spec>-status-ac.md in a factory run.
// Usage: node scripts/factory/integrate.mjs --run <run> --k K1 --layers integration,e2e --verdict <verifier result json>
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { runGate } from './gate.mjs'
import {
  attempt as exec,
  commitAll,
  git,
  isMain,
  logEvent,
  parseArgs,
  readJson,
  readManifest,
  wtPathOf,
} from './lib.mjs'

const today = () => new Date().toISOString().slice(0, 10)
const cell = (text) =>
  String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\s*\n\s*/g, ' ')
    .trim()

function updateStatus({ cwd, manifest, k, topic, method, evidence }) {
  const file = path.join(cwd, 'docs', 'specs', `${manifest.spec}-status-ac.md`)
  const header = [
    `# Stan realizacji: ${manifest.spec}`,
    '',
    `Specyfikacja: [${manifest.spec}-specyfikacja.md](${manifest.spec}-specyfikacja.md)  `,
    `Ostatnia aktualizacja: ${today()}`,
    '',
    '## Status kryteriów',
    '',
    'Legenda: ✅ spełnione · ❌ niespełnione · ⬜ nie sprawdzono',
    '',
    '| ID | Temat (skrót) | Status | Metoda i data | Dowód / uwagi |',
    '| --- | --- | --- | --- | --- |',
    '',
    '## Obserwacje i warunki sprawdzenia',
    '',
    '- Statusy z przebiegów fabryki zapisuje `scripts/factory/integrate.mjs` po bramce i werdykcie `ac-verifier`.',
    '',
  ].join('\n')
  let text = existsSync(file) ? readFileSync(file, 'utf8') : header
  const row = `| ${k} | ${cell(topic)} | ✅ | ${cell(method)}, ${today()} | ${cell(evidence)} |`
  const rowRe = new RegExp(`^\\| ${k} \\|.*$`, 'm')
  if (rowRe.test(text)) text = text.replace(rowRe, row)
  else text = text.replace(/(\| --- \| --- \| --- \| --- \| --- \|\n(?:\|.*\n)*)/, `$1${row}\n`)
  text = text.replace(/^Ostatnia aktualizacja: .*$/m, `Ostatnia aktualizacja: ${today()}`)
  writeFileSync(file, text)
}

export async function integrate({ run, k, layers, verdict }) {
  const manifest = readManifest(run)
  const cwd = wtPathOf(manifest.intWt)
  const sliceBranch = `${manifest.branchPrefix}/${k}`
  if (verdict.output?.result !== 'PASS') throw new Error(`Verifier verdict is not PASS for ${k}`)
  if (git(['status', '--porcelain'], cwd)) throw new Error('Integration worktree is not clean')

  // Roll back to this exact commit on failure; HEAD~1 is wrong when no merge commit was made.
  const preMerge = git(['rev-parse', 'HEAD'], cwd)
  const merge = exec(
    `git merge --no-ff --no-edit -m "Merge ${k} into ${manifest.intBranch}" ${sliceBranch}`,
    { cwd }
  )
  if (!merge.ok) {
    exec('git merge --abort', { cwd })
    logEvent(run, { event: 'integrate', k, ok: false, reason: 'merge-conflict' })
    return { ok: false, k, reason: 'merge conflict', detail: merge.tail }
  }
  if (git(['rev-parse', 'HEAD'], cwd) === preMerge) {
    logEvent(run, { event: 'integrate', k, ok: false, reason: 'nothing-to-merge' })
    return { ok: false, k, reason: `nothing to merge from ${sliceBranch}` }
  }
  const sync = exec(`node scripts/factory/db-sync.mjs .`, { cwd })
  const gate = sync.ok
    ? await runGate({ run, wt: manifest.intWt, k, layers, base: preMerge, attempt: 'int' })
    : null
  if (!gate?.ok) {
    git(['reset', '-q', '--hard', preMerge], cwd)
    exec(`node scripts/factory/db-sync.mjs .`, { cwd })
    logEvent(run, { event: 'integrate', k, ok: false, reason: 'gate' })
    return {
      ok: false,
      k,
      reason: sync.ok ? 'integration gate failed' : 'db sync failed',
      gate,
      detail: sync.tail,
    }
  }

  updateStatus({
    cwd,
    manifest,
    k,
    topic: verdict.output.summary,
    method: `test automatyczny (${layers.join(' + ')}), bramka + mutacja + ac-verifier`,
    evidence: `docs/factory/${run}/slices/${k}.md; ${verdict.output.evidence}`.slice(0, 400),
  })
  const sha = commitAll(cwd, `Update ${k} status after factory verification`)
  logEvent(run, { event: 'integrate', k, ok: true, commit: sha })
  return { ok: true, k, commit: sha, mergeHead: git(['rev-parse', '--short', 'HEAD~1'], cwd) }
}

if (isMain(import.meta.url)) {
  const { options } = parseArgs(process.argv.slice(2))
  try {
    const result = await integrate({
      run: options.run,
      k: options.k,
      layers: String(options.layers ?? '')
        .split(',')
        .filter(Boolean),
      verdict: readJson(options.verdict, {}),
    })
    console.log(JSON.stringify(result, null, 2))
    process.exit(result.ok ? 0 : 1)
  } catch (error) {
    console.log(JSON.stringify({ ok: false, error: String(error.message ?? error) }))
    process.exit(1)
  }
}
