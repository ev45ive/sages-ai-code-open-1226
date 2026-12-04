import { execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string
  }
}

export default function setup(project: TestProject) {
  const dir = mkdtempSync(join(tmpdir(), 'easyshop-test-'))
  const url = `file:${join(dir, 'test.db').replaceAll('\\', '/')}`

  // Both --url and the env variable point at the temp database, so .env is never used
  execSync(`npx prisma db push --url "${url}"`, {
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'pipe',
  })

  project.provide('databaseUrl', url)

  return () => rmSync(dir, { recursive: true, force: true })
}
