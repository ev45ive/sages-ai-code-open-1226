'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { SkippedCartItem } from '@/types'

export interface CartItem {
  productId: string
  name: string
  price: number   // grosze
  quantity: number
  imageUrl: string
}

export type MergeNotice = SkippedCartItem & { name: string }

interface CartState {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  total: () => number
  // Result of the last guest-to-account merge, not persisted
  mergeNotices: MergeNotice[]
  noticeDismissed: boolean
  applyMerge: (sentIds: string[], skipped: SkippedCartItem[]) => void
  dismissNotice: () => void
  discardSkipped: (productId: string) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((s) => {
          const existing = s.items.find((i) => i.productId === item.productId)
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            }
          }
          return { items: [...s.items, item] }
        }),

      removeItem: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),

      updateQuantity: (productId, quantity) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        })),

      clearCart: () => set({ items: [], mergeNotices: [] }),

      mergeNotices: [],
      noticeDismissed: false,

      applyMerge: (sentIds, skipped) =>
        set((s) => {
          const reasons = new Map(skipped.map((i) => [i.productId, i.reason]))
          const sent = new Set(sentIds)
          const notices = s.items
            .filter((i) => reasons.has(i.productId))
            .map((i) => ({ productId: i.productId, name: i.name, reason: reasons.get(i.productId)! }))
          // Missing products leave the cart for good, so keep their notice across later merges
          const gone = s.mergeNotices.filter((n) => n.reason === 'missing' && !sent.has(n.productId))
          const next = [...gone, ...notices]
          const known = new Set(s.mergeNotices.map((n) => n.productId))
          return {
            // Skipped items wait in the browser; missing ones can never be transferred
            items: s.items.filter((i) => {
              if (!sent.has(i.productId)) return true
              const reason = reasons.get(i.productId)
              return reason !== undefined && reason !== 'missing'
            }),
            mergeNotices: next,
            noticeDismissed: s.noticeDismissed && next.every((n) => known.has(n.productId)),
          }
        }),

      dismissNotice: () => set({ noticeDismissed: true }),

      discardSkipped: (productId) =>
        set((s) => ({
          items: s.items.filter((i) => i.productId !== productId),
          mergeNotices: s.mergeNotices.filter((n) => n.productId !== productId),
        })),

      total: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: 'shopeasy-guest-cart',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    }
  )
)
