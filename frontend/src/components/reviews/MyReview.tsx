import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, type Review } from '../../lib/api'
import { useLocalized } from '../../lib/useLocalized'
import { ReviewForm } from './ReviewForm'

/** A student writes, follows and rewrites their review. */
export function MyReview({ name }: { name: string }) {
  const { t } = useLocalized()
  const { hash } = useLocation()
  const ref = useRef<HTMLElement>(null)
  const [review, setReview] = useState<Review | null | undefined>(undefined)

  useEffect(() => {
    api<{ data: Review | null }>('/review')
      .then((r) => setReview(r.data))
      .catch(() => setReview(null))
  }, [])
  // the section appears after the page has loaded, too late for the browser's own jump
  useEffect(() => {
    if (hash === '#review' && review !== undefined) ref.current?.scrollIntoView()
  }, [hash, review])

  if (review === undefined) return null
  return (
    <section ref={ref} id="review" className="mt-20 grid scroll-mt-24 gap-x-20 gap-y-8 border-t border-line pt-12 lg:grid-cols-[1fr_1.25fr]">
      <div>
        <h2 className="text-2xl">{t('reviews.mine')}</h2>
        <p className="mt-2 max-w-md text-muted">{t('reviews.mineText')}</p>
        {review && (
          <p role="status" className="mt-5 inline-block rounded-md bg-butter px-3 py-1.5 text-sm font-medium text-butter-ink">
            {t(`reviews.state.${review.status}`)}
          </p>
        )}
      </div>
      <ReviewForm
        initial={{ author_name: review?.author_name ?? name, author_detail: review?.author_detail ?? '', quote: review?.quote ?? '', rating: review?.rating ?? 0 }}
        submitLabel={t(review ? 'reviews.update' : 'reviews.send')}
        onSave={async (body) => setReview((await api<{ data: Review }>('/review', { method: 'POST', body })).data)}
      />
    </section>
  )
}
