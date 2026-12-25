import type { PublicReview } from '../../content/types'
import { useLocalized } from '../../lib/useLocalized'
import { Button } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { Stars } from './Stars'

/** Reviews in the students' own words, or an invitation while there are none. */
export function ReviewWall({ reviews }: { reviews: PublicReview[] }) {
  const { t } = useLocalized()

  if (!reviews.length) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-8 border-y border-line py-12">
        <p className="max-w-xl text-xl text-muted">{t('reviews.none')}</p>
        <Button to="/account#review">{t('reviews.write')}</Button>
      </div>
    )
  }

  return (
    <>
      <ul className="gap-10 sm:columns-2 lg:columns-3">
        {reviews.slice(0, 9).map((r, i) => (
          <li key={r.id} className="mb-10 break-inside-avoid">
            <Reveal delay={(i % 3) * 0.08}>
              <figure className="slab p-7 sm:p-8">
                <Stars rating={r.rating} />
                <blockquote className="mt-5 text-lg leading-relaxed break-words whitespace-pre-line" dir="auto">
                  {r.quote}
                </blockquote>
                <figcaption className="mt-7 border-t border-line pt-5">
                  <span className="block font-display text-xl" dir="auto">
                    {r.author_name}
                  </span>
                  {r.author_detail && (
                    <span className="block text-muted" dir="auto">
                      {r.author_detail}
                    </span>
                  )}
                </figcaption>
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
      <Button to="/account#review" variant="secondary">
        {t('reviews.write')}
      </Button>
    </>
  )
}
