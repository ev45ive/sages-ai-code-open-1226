import { afterAll, expect, test } from 'vitest'
import { db } from '@/lib/db'

afterAll(() => db.$disconnect())

test('uses an empty temporary database', async () => {
  expect(process.env.DATABASE_URL).toContain('easyshop-test-')
  await expect(db.user.count()).resolves.toBe(0)
})
