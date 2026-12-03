'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/store/cart'

// accountCount is null for guests, whose cart lives only in the browser
export function CartLink({ accountCount }: { accountCount: number | null }) {
  const guestCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0))

  useEffect(() => {
    useCartStore.persist.rehydrate()
  }, [])

  const count = accountCount ?? guestCount

  return (
    <Link href="/cart" className="text-gray-700 hover:text-blue-600">
      🛒 Koszyk{count > 0 && ` (${count})`}
    </Link>
  )
}
