import { inject } from 'vitest'

// Must run before any test file imports lib/db
process.env.DATABASE_URL = inject('databaseUrl')
