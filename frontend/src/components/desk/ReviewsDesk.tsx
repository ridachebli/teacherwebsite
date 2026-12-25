import { useState } from 'react'
import { api, type Review } from '../../lib/api'
import { useLocalized } from '../../lib/useLocalized'
import { ReviewForm } from '../reviews/ReviewForm'
import { Stars } from '../reviews/Stars'

/** The tutor decides which reviews the public sees. */
export function ReviewsDesk({ list, onChange }: { list: Review[]; onChange: () => void }) {
  const { t, locale } = useLocalized()
  const [adding, setAdding] = useState(false)
  const [busy, setBusy] = useState<number | null>(null)
  const [failed, setFailed] = useState<number | null>(null)

  const run = async (r: Review, method: 'PATCH' | 'DELETE', status?: Review['status']) => {
    setBusy(r.id)
    setFailed(null)
    try {
      await api(`/admin/reviews/${r.id}`, { method, body: status && { status } })
      onChange()
    } catch {
      setFailed(r.id)
    } finally {
      setBusy(null)
    }
  }
  const waitingFirst = [...list].sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'))

  return (
    <>
      {adding ? (
        <div className="slab mb-10 max-w-3xl p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-6">
            <div>
              <h2 className="text-2xl">{t('reviews.addTitle')}</h2>
              <p className="mt-2 text-muted">{t('reviews.addText')}</p>
            </div>
            <button type="button" onClick={() => setAdding(false)} className="key h-10 shrink-0 px-4 text-sm">
              {t('desk.close')}
            </button>
          </div>
          <ReviewForm
            initial={{ author_name: '', author_detail: '', quote: '', rating: 0 }}
            submitLabel={t('reviews.publish')}
            onSave={async (body) => {
              await api('/admin/reviews', { method: 'POST', body })
              setAdding(false)
              onChange()
            }}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="key mb-8 h-10 px-4 text-sm">
          {t('reviews.addTitle')}
        </button>
      )}

      {!list.length && <p className="max-w-prose text-lg text-muted">{t('reviews.deskEmpty')}</p>}
      <ul className="grid gap-6 xl:grid-cols-2">
        {waitingFirst.map((r) => (
          <li key={r.id} className="slab flex flex-col p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Stars rating={r.rating} />
              <span className={`rounded-md px-2.5 py-1 text-sm font-medium ${r.status === 'pending' ? 'bg-butter text-butter-ink' : r.status === 'published' ? 'bg-lavender text-lavender-ink' : 'bg-surface-2 text-muted'}`}>{t(`reviews.badge.${r.status}`)}</span>
            </div>
            <p className="mt-4 flex-1 break-words whitespace-pre-line" dir="auto">
              {r.quote}
            </p>
            <p className="mt-5 text-sm text-muted">
              <bdi className="font-medium text-ink">{r.author_name}</bdi>
              {r.author_detail && (
                <>
                  {' · '}
                  <bdi>{r.author_detail}</bdi>
                </>
              )}
              {' · '}
              {new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(r.created_at))}
              {' · '}
              {t(r.is_sample ? 'reviews.sample' : r.user_id ? 'reviews.fromAccount' : 'reviews.byHand')}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {r.status !== 'published' && (
                <button type="button" disabled={busy === r.id} onClick={() => void run(r, 'PATCH', 'published')} className="key h-10 border-transparent bg-ink px-4 text-sm text-bg">
                  {t('reviews.publish')}
                </button>
              )}
              {r.status !== 'hidden' && (
                <button type="button" disabled={busy === r.id} onClick={() => void run(r, 'PATCH', 'hidden')} className="key h-10 px-4 text-sm">
                  {t('reviews.hide')}
                </button>
              )}
              <button type="button" disabled={busy === r.id} onClick={() => window.confirm(t('reviews.confirmDelete')) && void run(r, 'DELETE')} className="key h-10 px-4 text-sm text-bad">
                {t('reviews.delete')}
              </button>
            </div>
            {failed === r.id && (
              <p role="alert" className="mt-3 text-sm text-bad">
                {t('errors.unknown')}
              </p>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
