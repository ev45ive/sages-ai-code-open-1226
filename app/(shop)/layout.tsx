import type { ReactNode } from 'react'
import { CartMergeNotice } from '@/components/cart/CartMergeNotice'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { getSessionUser } from '@/lib/session'

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser()

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      {user && <CartMergeNotice />}
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
