import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import {
  addFavorite,
  getFavoriteProductIds,
  getFavorites,
  removeFavorite,
} from '@/lib/actions/favorites'
import { db } from '@/lib/db'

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
    await db.user.create({
      data: {
        id: OTHER_USER_ID,
        email: 'fav-other@example.test',
        name: 'Fav Other',
        passwordHash: 'unused',
      },
    })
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
})
