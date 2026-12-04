'use client'

import { useOptimistic, useTransition } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { addFavorite, removeFavorite } from '@/lib/actions/favorites'
import { cn } from '@/lib/utils'

interface FavoriteButtonProps {
  productId: string
  initialFavorite: boolean
  isLoggedIn: boolean
  className?: string
}

export function FavoriteButton({
  productId,
  initialFavorite,
  isLoggedIn,
  className,
}: FavoriteButtonProps) {
  // Shows the new state at once; falls back to the server state if the action saves nothing
  const [pressed, setPressed] = useOptimistic(initialFavorite)
  const [, startTransition] = useTransition()

  const handleClick = () => {
    // Guests must not call the action
    if (!isLoggedIn) return

    startTransition(async () => {
      setPressed(!pressed)
      await (pressed ? removeFavorite(productId) : addFavorite(productId))
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-pressed={pressed}
      aria-label={pressed ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
      className={className}
      onClick={handleClick}
    >
      <Heart aria-hidden="true" className={cn(pressed && 'fill-red-500 text-red-500')} />
    </Button>
  )
}
