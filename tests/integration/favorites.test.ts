import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  addFavorite,
  getFavoriteProductIds,
  getFavorites,
  removeFavorite,
} from '@/lib/actions/favorites'
import { db } from '@/lib/db'

const USER_ID = 'fav-user'
const OTHER_USER_ID = 'fav-other'
const CATEGORY_ID = 'fav-category'
const PRODUCT_IDS = ['fa', 'fb']

// null = no session (guest or expired session cookie)
let sessionUser: { id: string } | null = null

vi.mock('@/lib/session', () => ({ getSessionUser: async () => sessionUser }))
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }))

async function allFavorites() {
  return db.favorite.findMany({ select: { userId: true, productId: true } })
}

describe('favorites actions', () => {
  beforeAll(async () => {
    for (const id of [USER_ID, OTHER_USER_ID]) {
      await db.user.create({
        data: { id, email: `${id}@example.test`, name: id, passwordHash: 'unused' },
      })
    }
    await db.category.create({ data: { id: CATEGORY_ID, name: 'Fav', slug: 'fav' } })
    for (const id of PRODUCT_IDS) {
      await db.product.create({
        data: { id, name: id, slug: id, price: 100, stock: 20, categoryId: CATEGORY_ID },
      })
    }
  })

  beforeEach(async () => {
    sessionUser = null
    await db.favorite.deleteMany()
    await db.favorite.create({ data: { userId: OTHER_USER_ID, productId: 'fa' } })
  })

  // The database is shared between test files, so leave it empty
  afterAll(async () => {
    await db.favorite.deleteMany()
    await db.product.deleteMany()
    await db.category.deleteMany()
    await db.user.deleteMany()
    await db.$disconnect()
  })

  test('K10: rejects adding a favorite without a session and saves nothing', async () => {
    const result = await addFavorite('fb')

    expect(result).toEqual({ error: 'Zaloguj się, aby dodać do ulubionych.' })
    await expect(allFavorites()).resolves.toEqual([{ userId: OTHER_USER_ID, productId: 'fa' }])
  })

  test('K10: rejects removing a favorite without a session and keeps it', async () => {
    const result = await removeFavorite('fa')

    expect(result).toEqual({ error: 'Zaloguj się, aby zarządzać ulubionymi.' })
    await expect(allFavorites()).resolves.toEqual([{ userId: OTHER_USER_ID, productId: 'fa' }])
  })

  test('K10: exposes no account favorites without a session', async () => {
    await expect(getFavoriteProductIds()).resolves.toEqual([])
    await expect(getFavorites()).resolves.toEqual([])
  })

  // Control case: proves the rejections above come from the missing session
  test('K10: accepts the same operations with a session, only on that account', async () => {
    sessionUser = { id: OTHER_USER_ID }

    await expect(addFavorite('fb')).resolves.toEqual({ success: true })
    await expect(removeFavorite('fa')).resolves.toEqual({ success: true })

    await expect(allFavorites()).resolves.toEqual([{ userId: OTHER_USER_ID, productId: 'fb' }])
    await expect(getFavoriteProductIds()).resolves.toEqual(['fb'])
    await expect(getFavorites()).resolves.toMatchObject([{ product: { id: 'fb' } }])
  })

  test('K12: adding a product that is already a favorite succeeds without a duplicate', async () => {
    sessionUser = { id: USER_ID }
    await expect(addFavorite('fa')).resolves.toStrictEqual({ success: true })

    await expect(addFavorite('fa')).resolves.toStrictEqual({ success: true })

    // getFavorites() is what /account/favorites renders
    await expect(getFavorites()).resolves.toMatchObject([{ productId: 'fa' }])
    await expect(db.favorite.count({ where: { userId: USER_ID } })).resolves.toBe(1)
  })

  test('K12: concurrent adds of the same product both succeed and keep one favorite', async () => {
    sessionUser = { id: USER_ID }

    const results = await Promise.all([addFavorite('fa'), addFavorite('fa')])

    expect(results).toStrictEqual([{ success: true }, { success: true }])
    await expect(getFavorites()).resolves.toMatchObject([{ productId: 'fa' }])
    await expect(db.favorite.count({ where: { userId: USER_ID } })).resolves.toBe(1)
  })
})
