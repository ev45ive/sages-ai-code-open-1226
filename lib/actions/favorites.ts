'use server'
import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/session'

// ─── Odczyt ──────────────────────────────────────────────

export async function getFavoriteProductIds(): Promise<string[]> {
  const user = await getSessionUser()
  if (!user) return []

  const favorites = await db.favorite.findMany({
    where: { userId: user.id },
    select: { productId: true },
  })
  return favorites.map((favorite) => favorite.productId)
}

export async function getFavorites() {
  const user = await getSessionUser()
  if (!user) return []

  return db.favorite.findMany({
    where: { userId: user.id },
    include: { product: true },
    // Newest first; id breaks ties between equal timestamps
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
}

// ─── Mutacje ─────────────────────────────────────────────

export async function addFavorite(productId: string) {
  const user = await getSessionUser()
  if (!user) return { error: 'Zaloguj się, aby dodać do ulubionych.' }

  const product = await db.product.findUnique({ where: { id: productId } })
  if (!product) return { error: 'Produkt nie istnieje.' }

  // Upsert keeps repeated adds idempotent
  await db.favorite.upsert({
    where: { userId_productId: { userId: user.id, productId } },
    create: { userId: user.id, productId },
    update: {},
  })
  revalidatePath('/', 'layout')
  return { success: true }
}

export async function removeFavorite(productId: string) {
  const user = await getSessionUser()
  if (!user) return { error: 'Zaloguj się, aby zarządzać ulubionymi.' }

  await db.favorite.deleteMany({ where: { userId: user.id, productId } })
  revalidatePath('/', 'layout')
  return { success: true }
}
