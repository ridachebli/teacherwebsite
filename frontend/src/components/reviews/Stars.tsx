import { Star } from 'lucide-react'
import { useLocalized } from '../../lib/useLocalized'

export function Stars({ rating }: { rating: number }) {
  const { t, num } = useLocalized()
  return (
    <span className="flex gap-1 text-pop-butter" role="img" aria-label={t('reviews.outOf', { n: num(rating) })}>
      {[1, 2, 3, 4, 5].map((k) => (
        <Star key={k} className={`size-4.5 ${k <= rating ? 'fill-current' : 'opacity-40'}`} strokeWidth={1.5} aria-hidden="true" />
      ))}
    </span>
  )
}
