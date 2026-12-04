// Shared helpers for the feature-factory scripts (paths, process runs, ports, events).
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const isWindows = process.platform === 'win32'

export function git(args, cwd = process.cwd()) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' })
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed:\n${result.stderr}`)
  return result.stdout.trim()
}

// Main checkout root, also when called from inside a worktree.
export function mainRoot(cwd = process.cwd()) {
  const common = git(['rev-parse', '--path-format=absolute', '--git-common-dir'], cwd)
  return path.dirname(common)
}

// Factory home lives next to the repo so tsc/eslint/vitest of the main checkout never see worktrees.
export function factoryHome(cwd = process.cwd()) {
  return process.env.FACTORY_HOME ?? `${mainRoot(cwd)}.factory`
}

export const worktreesDir = (cwd) => path.join(factoryHome(cwd), 'wt')

export function isInsideFactoryWorktree(dir) {
  const rel = path.relative(worktreesDir(dir), path.resolve(dir))
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel)
}

export function assertName(name) {
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(name ?? '')) throw new Error(`Invalid name: ${name}`)
}

// Runs a shell command, inheriting output; returns duration in ms or throws.
export function run(commandLine, { cwd, env, quiet = false } = {}) {
  const started = Date.now()
  const result = spawnSync(commandLine, {
    cwd,
    env: { ...process.env, ...env },
    shell: true,
    stdio: quiet ? 'pipe' : ['ignore', process.stderr, process.stderr],
    encoding: 'utf8',
  })
  if (result.status !== 0) {
    const output = quiet ? `\n${result.stdout ?? ''}${result.stderr ?? ''}`.slice(-4000) : ''
    throw new Error(`Command failed (${result.status}) in ${cwd}: ${commandLine}${output}`)
  }
  return Date.now() - started
}

export function readJson(file, fallback) {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback
}

export function writeJson(file, data) {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`)
}

const PORT_RANGE = [3101, 3199]

export function allocatePort(name) {
  const file = path.join(factoryHome(), 'ports.json')
  const ports = readJson(file, {})
  if (ports[name]) return ports[name]
  const used = new Set(Object.values(ports))
  for (let port = PORT_RANGE[0]; port <= PORT_RANGE[1]; port++) {
    if (!used.has(port)) {
      writeJson(file, { ...ports, [name]: port })
      return port
    }
  }
  throw new Error('No free factory port')
}

export function releasePort(name) {
  const file = path.join(factoryHome(), 'ports.json')
  const ports = readJson(file, {})
  delete ports[name]
  writeJson(file, ports)
}

export function killProcessTree(pid) {
  if (!pid) return
  if (isWindows) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' })
  else {
    try {
      process.kill(-pid, 'SIGTERM')
    } catch {
      try {
        process.kill(pid, 'SIGTERM')
      } catch {}
    }
  }
}

// Append-only event log of a run (observability).
export function logEvent(run, event) {
  const file = path.join(factoryHome(), 'runs', run, 'events.jsonl')
  mkdirSync(path.dirname(file), { recursive: true })
  appendFileSync(file, `${JSON.stringify({ ts: new Date().toISOString(), ...event })}\n`)
}

export function parseArgs(argv) {
  const positional = []
  const options = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg.startsWith('--')) {
      const [key, inline] = arg.slice(2).split('=')
      if (inline !== undefined) options[key] = inline
      else if (argv[i + 1] && !argv[i + 1].startsWith('--')) options[key] = argv[++i]
      else options[key] = true
    } else positional.push(arg)
  }
  return { positional, options }
}
