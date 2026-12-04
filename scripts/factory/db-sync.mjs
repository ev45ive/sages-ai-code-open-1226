// Sync the database of a factory worktree: prisma generate + db push + seed (idempotent via
// workshop-setup), or a fresh seed only (--seed-only, used before E2E).
// Refuses to run outside <repo>.factory/wt/ so the main checkout's workshop.db is never touched.
// Usage: node scripts/factory/db-sync.mjs <worktree-path> [--seed-only]
import path from 'node:path'
import { isInsideFactoryWorktree, parseArgs, run } from './lib.mjs'

const { positional, options } = parseArgs(process.argv.slice(2))
const target = path.resolve(positional[0] ?? process.cwd())

try {
  if (!isInsideFactoryWorktree(target)) throw new Error(`Not a factory worktree: ${target}`)
  const timingsMs = options['seed-only']
    ? { seed: run('npm run seed', { cwd: target, quiet: true }) }
    : { setup: run('node scripts/workshop-setup.mjs', { cwd: target, quiet: true }) }
  console.log(JSON.stringify({ ok: true, target, timingsMs }))
} catch (error) {
  console.log(JSON.stringify({ ok: false, target, error: String(error.message ?? error) }))
  process.exit(1)
}
