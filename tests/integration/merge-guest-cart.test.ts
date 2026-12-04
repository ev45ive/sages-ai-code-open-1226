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
    await db.product.create({
      data: { id: 'out', name: 'out', slug: 'out', price: 100, stock: 0, categoryId: CATEGORY_ID },
    })
    await db.product.create({
      data: { id: 'low', name: 'low', slug: 'low', price: 100, stock: 3, categoryId: CATEGORY_ID },
    })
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

  test('K17, K5: leaves an account item unchanged when the product is out of stock', async () => {
    await givenAccountCart({ out: 2 })

    const result = await mergeGuestCart([{ productId: 'out', quantity: 4 }])

    expect(result).toEqual({ success: true })
    await expect(accountCart()).resolves.toEqual({ out: 2 })
  })

  test('K17: skips a new out-of-stock guest item and merges the next one', async () => {
    const result = await mergeGuestCart([
      { productId: 'out', quantity: 1 },
      { productId: 'p1', quantity: 3 },
    ])

    expect(result).toEqual({ success: true })
    await expect(accountCart()).resolves.toEqual({ p1: 3 })
  })

  test.each([
    { productId: 'p1', account: 2, guest: 15, expected: 10 },
    { productId: 'low', account: 2, guest: 5, expected: 3 },
    { productId: 'low', account: 8, guest: 2, expected: 3 },
  ])(
    'K16, K5: caps an account item ($productId: account $account, guest $guest -> $expected)',
    async ({ productId, account, guest, expected }) => {
      await givenAccountCart({ [productId]: account })

      const result = await mergeGuestCart([{ productId, quantity: guest }])

      expect(result).toEqual({ success: true })
      await expect(accountCart()).resolves.toEqual({ [productId]: expected })
    }
  )

  test.each([
    { productId: 'p1', guest: 15, expected: 10 },
    { productId: 'low', guest: 5, expected: 3 },
  ])(
    'K16: caps a new item ($productId: guest $guest -> $expected)',
    async ({ productId, guest, expected }) => {
      const result = await mergeGuestCart([{ productId, quantity: guest }])

      expect(result).toEqual({ success: true })
      await expect(accountCart()).resolves.toEqual({ [productId]: expected })
    }
  )

  test('K6: skips a new guest item above the limit without an error', async () => {
    await givenAccountCart({ p1: 1, p2: 1, p3: 1, p4: 1, p5: 1 })

    const result = await mergeGuestCart([{ productId: 'p6', quantity: 2 }])

    expect(result).toEqual({ success: true })
    await expect(accountCart()).resolves.toEqual({ p1: 1, p2: 1, p3: 1, p4: 1, p5: 1 })
  })
})
