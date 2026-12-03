// PostToolUse hook: format and lint the file the agent has just edited.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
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

// console.log('format-file', JSON.stringify(input))

// Claude Code and Copilot use different payload shapes.
let args = input.tool_input ?? input.toolArgs ?? {}
if (typeof args === 'string') {
  try {
    args = JSON.parse(args)
  } catch {
    args = {}
  }
}
const target = args.file_path ?? args.filePath ?? args.path
if (typeof target !== 'string') process.exit(0)

const file = path.resolve(root, target)
const relative = path.relative(root, file)
const outside = relative.startsWith('..') || path.isAbsolute(relative)
const forbidden = relative.split(path.sep).join('/').startsWith('docs/')
const isCode = /\.(?:tsx?|html|css)$/.test(relative)
if (outside || forbidden || !isCode || !existsSync(file)) process.exit(0)

const run = (bin, binArgs) =>
  spawnSync(process.execPath, [path.join(root, 'node_modules', bin), ...binArgs], {
    cwd: root,
    encoding: 'utf8',
  })

const results = [run('prettier/bin/prettier.cjs', ['--write', '--ignore-unknown', relative])]
if (/\.(?:[cm]?[jt]s|[jt]sx)$/.test(relative)) {
  results.push(run('eslint/bin/eslint.js', ['--fix', '--quiet', '--no-warn-ignored', relative]))
}

const failed = results.filter((result) => result.status !== 0)
if (failed.length > 0) {
  process.stderr.write(failed.map((result) => `${result.stdout}${result.stderr}`).join('\n'))
  process.exit(2) // Feeds the errors back to the agent.
}
