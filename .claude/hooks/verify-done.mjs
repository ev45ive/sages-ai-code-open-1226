// Stop hook: enforce the automatable part of the Definition of Done.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

function readInput() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    return {}
  }
}

const input = readInput()

const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' }).stdout ?? ''
const scope = ['--', '.', ':(exclude)docs/ai-sessions']
const changed = [
  ...git(['diff', '--name-only', 'HEAD', ...scope]).split('\n'),
  ...git(['ls-files', '--others', '--exclude-standard', ...scope]).split('\n'),
].filter(Boolean)

const codeFiles = changed.filter((file) => /\.(?:tsx?|html|css)$/.test(file)).sort()
if (codeFiles.length === 0) process.exit(0)

// Skip when the code is identical to the last successfully verified state.
const hash = createHash('sha256')
for (const name of codeFiles) {
  const file = path.join(root, name)
  hash.update(name).update(existsSync(file) ? readFileSync(file) : 'deleted')
}
const fingerprint = hash.digest('hex')
const cacheDir = path.join(root, 'node_modules/.cache')
const cacheFile = path.join(cacheDir, 'verify-done.hash')
if (existsSync(cacheFile) && readFileSync(cacheFile, 'utf8') === fingerprint) process.exit(0)

const existing = codeFiles.filter((name) => existsSync(path.join(root, name)))
const checks = [
  ['npm run lint', 'eslint/bin/eslint.js', ['--quiet']],
  ['npm run typecheck', 'typescript/bin/tsc', ['--noEmit']],
  ...(existing.length > 0
    ? [['prettier --check', 'prettier/bin/prettier.cjs', ['--check', ...existing]]]
    : []),
]

const failures = checks.flatMap(([label, bin, args]) => {
  const result = spawnSync(process.execPath, [path.join(root, 'node_modules', bin), ...args], {
    cwd: root,
    encoding: 'utf8',
  })
  if (result.status === 0) return []
  return [`${label} failed:\n${`${result.stdout}${result.stderr}`.slice(-4000)}`]
})

if (failures.length > 0) {
  const reason = failures.join('\n\n')
  // Block only once per stop chain to avoid endless loops.
  const alreadyBlocked = input.stop_hook_active === true
  console.log(
    JSON.stringify(alreadyBlocked ? { systemMessage: reason } : { decision: 'block', reason })
  )
  process.exit(0)
}

mkdirSync(cacheDir, { recursive: true })
writeFileSync(cacheFile, fingerprint)

const docTriggers = /^(?:app\/api\/|lib\/actions\/)/
const docsTouched = changed.some((file) => /^(?:docs\/|README\.md|CONTRIBUTING\.md)/.test(file))
if (!docsTouched && codeFiles.some((file) => docTriggers.test(file))) {
  console.log(
    JSON.stringify({
      systemMessage:
        'Sprawdź, czy dokumentacja wymaga aktualizacji (.claude/skills/project-docs/references/doc-catalog.md).',
    })
  )
}
