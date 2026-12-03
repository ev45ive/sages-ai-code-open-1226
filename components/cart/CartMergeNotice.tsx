'use client'
import { useCartStore } from '@/store/cart'
import type { CartSkipReason } from '@/types'

const REASON_LABELS: Record<CartSkipReason, string> = {
  limit: 'przekroczony limit produktów w koszyku',
  unavailable: 'produkt chwilowo niedostępny',
  missing: 'produktu nie ma już w ofercie',
}

export function CartMergeNotice() {
  const notices = useCartStore((s) => s.mergeNotices)
  const dismissed = useCartStore((s) => s.noticeDismissed)
  const dismiss = useCartStore((s) => s.dismissNotice)
  const discard = useCartStore((s) => s.discardSkipped)

  if (dismissed || notices.length === 0) return null

  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50 text-amber-900">
      <div className="mx-auto max-w-4xl px-4 py-3 text-sm">
        <p className="font-semibold">Nie wszystkie produkty trafiły do koszyka konta:</p>
        <ul className="my-2 space-y-1">
          {notices.map((n) => (
            <li key={n.productId} className="flex items-center justify-between gap-4">
              <span>{n.name}: {REASON_LABELS[n.reason]}</span>
              {n.reason !== 'missing' && (
                <button onClick={() => discard(n.productId)} className="text-red-600 hover:underline">
                  Usuń
                </button>
              )}
            </li>
          ))}
        </ul>
        {notices.some((n) => n.reason !== 'missing') && (
          <p>Produkty z opcją „Usuń” zachowaliśmy w tej przeglądarce. Trafią do koszyka, gdy będzie to możliwe.</p>
        )}
        <button onClick={dismiss} className="mt-2 font-semibold hover:underline">
          Zamknij
        </button>
      </div>
    </div>
  )
}
