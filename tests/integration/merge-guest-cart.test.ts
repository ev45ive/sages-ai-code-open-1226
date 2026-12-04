import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { mergeGuestCart } from '@/lib/actions/cart'
import { db } from '@/lib/db'

const USER_ID = 'merge-user'
const CATEGORY_ID = 'merge-category'
const PRODUCT_IDS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']

vi.mock('@/lib/session', () => ({ getSessionUser: async () => ({ id: 'merge-user' }) }))
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }))

async function givenAccountCart(items: Record<string, number>) {
  for (const [productId, quantity] of Object.entries(items)) {
    await db.cartItem.create({ data: { userId: USER_ID, productId, quantity } })
  }
}

async function accountCart() {
  const rows = await db.cartItem.findMany({ where: { userId: USER_ID } })
  return Object.fromEntries(rows.map((row) => [row.productId, row.quantity]))
}

describe('mergeGuestCart', () => {
  beforeAll(async () => {
    await db.user.create({
      data: { id: USER_ID, email: 'merge@example.test', name: 'Merge', passwordHash: 'unused' },
    })
    await db.category.create({ data: { id: CATEGORY_ID, name: 'Merge', slug: 'merge' } })
    for (const id of PRODUCT_IDS) {
      await db.product.create({
        data: { id, name: id, slug: id, price: 100, stock: 20, categoryId: CATEGORY_ID },
      })
    }
  })

  beforeEach(async () => {
    await db.cartItem.deleteMany()
  })

  // The database is shared between test files, so leave it empty
  afterAll(async () => {
    await db.cartItem.deleteMany()
    await db.product.deleteMany()
    await db.category.deleteMany()
    await db.user.deleteMany()
    await db.$disconnect()
  })

  test.each([
    { account: 4, guest: 2 },
    { account: 2, guest: 4 },
  ])('K5: keeps the larger quantity (account $account, guest $guest)', async (quantities) => {
    await givenAccountCart({ p1: quantities.account })

    await mergeGuestCart([{ productId: 'p1', quantity: quantities.guest }])

    await expect(accountCart()).resolves.toEqual({ p1: 4 })
  })

  test('K2: moves a new guest item with its quantity when below the limit', async () => {
    await givenAccountCart({ p1: 1, p2: 1, p3: 1, p4: 1 })

    await mergeGuestCart([{ productId: 'p5', quantity: 3 }])

    await expect(accountCart()).resolves.toEqual({ p1: 1, p2: 1, p3: 1, p4: 1, p5: 3 })
  })

  test('K5: updates an account item listed after a skipped one', async () => {
    await givenAccountCart({ p1: 2, p2: 1, p3: 1, p4: 1, p5: 1 })

    await mergeGuestCart([
      { productId: 'p6', quantity: 1 },
      { productId: 'p1', quantity: 4 },
    ])

    await expect(accountCart()).resolves.toEqual({ p1: 4, p2: 1, p3: 1, p4: 1, p5: 1 })
  })

  test('K6: skips a new guest item above the limit without an error', async () => {
    await givenAccountCart({ p1: 1, p2: 1, p3: 1, p4: 1, p5: 1 })

    const result = await mergeGuestCart([{ productId: 'p6', quantity: 2 }])

    expect(result).toEqual({ success: true })
    await expect(accountCart()).resolves.toEqual({ p1: 1, p2: 1, p3: 1, p4: 1, p5: 1 })
  })
})
