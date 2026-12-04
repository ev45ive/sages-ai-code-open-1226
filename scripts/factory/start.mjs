// Starts the interactive factory orchestrator session in the main checkout.
// Usage: node scripts/factory/start.mjs [extra claude args]
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { mainRoot } from './lib.mjs'

const root = mainRoot()
const result = spawnSync(
  'claude',
  [
    '--agent',
    'factory-orchestrator',
    '--settings',
    path.join(root, '.claude/factory/settings.orchestrator.json'),
    '-n',
    'factory-orchestrator',
    ...process.argv.slice(2),
  ],
  { cwd: root, stdio: 'inherit', env: { ...process.env, FACTORY_ROLE: 'orchestrator' } }
)
process.exit(result.status ?? 1)
