// PreToolUse guard for feature-factory agents. Active only when FACTORY_ROLE is set (by
// scripts/factory/run-agent.mjs or the orchestrator launcher); human sessions pass through.
// Exit 2 blocks the tool call and returns the reason to the agent.
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { factoryHome, isInsideFactoryWorktree } from '../../scripts/factory/lib.mjs'

const role = process.env.FACTORY_ROLE
if (!role) process.exit(0)

const block = (reason) => {
  process.stderr.write(`[factory-guard:${role}] ${reason}\n`)
  process.exit(2)
}

let input = {}
try {
  input = JSON.parse(readFileSync(0, 'utf8'))
} catch {
  block('Unreadable hook input.')
}
const cwd = path.resolve(input.cwd ?? process.cwd())
const tool = input.tool_name ?? ''
const toolInput = input.tool_input ?? {}

// Kill switch: global or per run.
const home = factoryHome(cwd)
const run = process.env.FACTORY_RUN
if (
  existsSync(path.join(home, 'runs', 'STOP')) ||
  (run && existsSync(path.join(home, 'runs', run, 'STOP')))
)
  block('STOP file present: the factory run is halted by a human.')

const isWorker = role !== 'orchestrator'
if (isWorker && !isInsideFactoryWorktree(cwd))
  block(`Workers must run inside a factory worktree, cwd: ${cwd}`)

// Repo-relative path allow/deny per role (posix, relative to the agent cwd).
const WRITE_RULES = {
  implementer: {
    deny: [
      /^docs\/specs\//,
      /^\.claude\//,
      /^scripts\/factory\//,
      /^(package(-lock)?\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml)$/,
      /^(playwright\.config\.ts|vitest\.config\.mts|tsconfig\.json|eslint\.config\.mjs)$/,
      /(^|\/)\.env/,
    ],
  },
  'ac-verifier': { allow: [/^docs\/factory\/[^/]+\/slices\//] },
  'spec-writer': { allow: [/^docs\/specs\/[^/]+-(specyfikacja|otwarte-pytania)\.md$/] },
  'slice-planner': {
    allow: [
      /^docs\/specs\/[^/]+-(technical-design|plan-weryfikacji|otwarte-pytania)\.md$/,
      /^docs\/factory\//,
    ],
  },
  'docs-writer': {
    allow: [/^docs\/(?!specs\/|factory\/|ai-sessions\/)/, /^(README|CONTRIBUTING)\.md$/, /^\.env\.example$/],
  },
  orchestrator: { allow: [/^docs\/factory\//] },
}

const toPosix = (p) => p.split(path.sep).join('/')

// before/after: replaced and new text (Edit) or old file and new content (Write).
function checkWrite(filePath, before, after) {
  const abs = path.resolve(cwd, filePath)
  // The orchestrator also owns the run state next to the repo (<repo>.factory/runs).
  if (role === 'orchestrator' && toPosix(abs).startsWith(`${toPosix(home)}/runs/`)) return
  const rel = toPosix(path.relative(cwd, abs))
  if (rel.startsWith('..') || path.isAbsolute(rel))
    block(`Write outside the workspace: ${filePath}`)

  const rules = WRITE_RULES[role]
  if (!rules) block(`Unknown factory role: ${role}`)
  if (rules.deny?.some((re) => re.test(rel))) block(`Role ${role} may not modify ${rel}`)
  if (rules.allow && !rules.allow.some((re) => re.test(rel)))
    block(`Role ${role} may only modify its own documents, not ${rel}`)

  if (/^tests\//.test(rel)) checkTestIntegrity(rel, before, after)
}

const kTitles = (text) =>
  new Set([...(text ?? '').matchAll(/['"`](K\d+:[^'"`]*)['"`]/g)].map((m) => m[1]))

function checkTestIntegrity(rel, before, after) {
  if (/\b(test|it|describe)\.(skip|only|fixme)\s*\(/.test(after ?? ''))
    block(`Do not skip/focus tests (.skip/.only/.fixme) in ${rel}`)
  const kept = kTitles(after)
  for (const title of kTitles(before))
    if (!kept.has(title)) block(`Do not remove or rename criterion test "${title}" in ${rel}`)
}

const COMMAND_DENY = [
  [
    /\bgit\s+(push|commit|rebase|merge|reset\s+--hard|checkout\s+--|branch\s+-D|worktree|stash\s+drop|clean)\b/,
    'git history/branch changes are done by factory scripts',
  ],
  [/\b(npm|pnpm)\s+(install|i|ci|add|remove|update)\b/, 'dependency changes need a human'],
  [
    /\bnpx\s+prisma\b|\bworkshop:setup\b|\bnpm\s+run\s+seed\b/,
    'use node scripts/factory/db-sync.mjs for database changes',
  ],
  [/\brm\s+-[a-z]*r|\bRemove-Item\b.*-Recurse/i, 'recursive delete is not allowed'],
  [/\.factory[\\/]runs[\\/]/, 'run state belongs to the orchestrator'],
]

if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
  const filePath = toolInput.file_path ?? toolInput.notebook_path ?? ''
  if (tool === 'MultiEdit') {
    for (const edit of toolInput.edits ?? []) checkWrite(filePath, edit.old_string, edit.new_string)
  } else if (tool === 'Write') {
    const abs = path.resolve(cwd, filePath)
    checkWrite(filePath, existsSync(abs) ? readFileSync(abs, 'utf8') : '', toolInput.content)
  } else checkWrite(filePath, toolInput.old_string, toolInput.new_string ?? toolInput.new_source)
} else if (isWorker && ['Bash', 'PowerShell'].includes(tool)) {
  const command = String(toolInput.command ?? '')
  for (const [re, reason] of COMMAND_DENY)
    if (re.test(command)) block(`Command not allowed (${reason}): ${command}`)
}

process.exit(0)
