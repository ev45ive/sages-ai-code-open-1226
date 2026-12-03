// Idempotentny setup warsztatu: każdy krok jest pomijany, jeśli już został wykonany.
// Stan zapisywany w .workshop/state.json, więc przerwany setup można uruchomić ponownie.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash, randomBytes } from 'node:crypto'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)

const envPath = resolve(root, '.env')
const examplePath = resolve(root, '.env.example')
const schemaPath = resolve(root, 'prisma/schema.prisma')
const dbPath = resolve(root, 'workshop.db')
const statePath = resolve(root, '.workshop/state.json')

const readState = () => (existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : {})
const saveState = (state) => {
  mkdirSync(dirname(statePath), { recursive: true })
  writeFileSync(statePath, JSON.stringify(state, null, 2))
}
const log = (step, message) => console.log(`[${step}] ${message}`)

function run(commandLine) {
  const result = spawnSync(commandLine, { stdio: 'inherit', shell: true })
  if (result.status !== 0) {
    console.error(
      `Krok nie powiódł się: ${commandLine}. Napraw błąd i uruchom ponownie npm run workshop:setup.`
    )
    process.exit(result.status ?? 1)
  }
}

// 1. Plik .env z szablonu; SESSION_SECRET generowany tylko gdy brak lub jest za krótki.
function ensureEnv() {
  const base = existsSync(envPath)
    ? readFileSync(envPath, 'utf8')
    : readFileSync(examplePath, 'utf8')
  const current = base.match(/^SESSION_SECRET="?([^"\n]*)"?$/m)?.[1] ?? ''
  if (existsSync(envPath) && current.length >= 32) return log('env', '.env już istnieje, pomijam')

  const created = !existsSync(envPath)
  const secret = randomBytes(32).toString('hex')
  const line = `SESSION_SECRET="${secret}"`
  const next = /^SESSION_SECRET=.*$/m.test(base)
    ? base.replace(/^SESSION_SECRET=.*$/m, line)
    : `${base.trimEnd()}\n${line}\n`
  writeFileSync(envPath, next)
  log('env', created ? 'utworzono .env' : 'wygenerowano nowy SESSION_SECRET w .env')
}

// Hash schematu wykrywa zmiany w modelach i wymusza ponowne generate/push.
const schemaHash = () => createHash('sha256').update(readFileSync(schemaPath)).digest('hex')

function main() {
  ensureEnv()
  const hash = schemaHash()
  const state = readState()

  // 2. Klient Prisma: pomijany, gdy wygenerowany dla aktualnego schematu.
  if (state.generatedFor === hash) {
    log('prisma generate', 'klient aktualny, pomijam')
  } else {
    run('npx prisma generate')
    state.generatedFor = hash
    saveState(state)
  }

  // 3. Baza: push pomijany, gdy plik bazy istnieje i schemat się nie zmienił.
  if (state.pushedFor === hash && existsSync(dbPath)) {
    log('prisma db push', 'baza zsynchronizowana, pomijam')
  } else {
    run('npx prisma db push')
    state.pushedFor = hash
    // Nowa baza wymaga ponownego seeda.
    delete state.seededFor
    saveState(state)
  }

  // 4. Seed: pomijany, gdy dane zostały już załadowane do tej bazy (seed czyści tabele, więc nie powtarzamy go przypadkiem).
  if (state.seededFor === hash) {
    log('seed', 'dane już załadowane, pomijam')
  } else {
    run('npm run seed')
    state.seededFor = hash
    saveState(state)
  }

  log('done', 'setup gotowy. Uruchom: npm run dev')
}

main()
