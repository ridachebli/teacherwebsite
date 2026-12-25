import { useCallback, useEffect, useId, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/context'
import { LessonFields, type Lesson } from '../components/desk/LessonFields'
import { useBookingText } from '../components/desk/useBookingText'
import { WhishButton } from '../components/pay/WhishButton'
import { MyReview } from '../components/reviews/MyReview'
import { Field, FormError } from '../components/ui/Field'
import { Seo } from '../components/ui/Seo'
import { useContent } from '../content/context'
import { api, ApiError, type Booking } from '../lib/api'
import { todayIn } from '../lib/dates'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'

const EMPTY: Lesson & { note: string } = { subjects: [], level: '', format: '', date: '', time: '16:00', duration: '60', note: '' }
const TONE = { pending: 'bg-butter text-butter-ink', confirmed: 'bg-lavender text-lavender-ink', declined: 'bg-surface-2 text-muted', cancelled: 'bg-surface-2 text-muted' }

/** A student's page: ask for a time, follow the answer. */
export default function Account() {
  const { t, p } = useLocalized()
  const { user, logout } = useAuth()
  const { content } = useContent()
  const brand = useBrand()
  const text = useBookingText()
  const id = useId()
  const contact = content.settings.contact
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const load = useCallback(() => {
    api<{ data: Booking[] }>('/bookings')
      .then((r) => {
        setBookings(r.data)
        setLoadFailed(false)
      })
      .catch(() => setLoadFailed(true))
  }, [])
  useEffect(() => {
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [load])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setSent(false)
    try {
      await api('/bookings', { method: 'POST', body: { ...form, duration: Number(form.duration) } })
      setForm(EMPTY)
      setSent(true)
      load()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const withdraw = async (b: Booking) => {
    await api(`/bookings/${b.id}/cancel`, { method: 'POST' }).catch(() => {})
    load()
  }

  return (
    <>
      <Seo title={t('account.mine')} brand={brand} />
      <section className="wrap min-h-svh pt-28 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <h1 className="text-4xl">{t('account.hello', { name: user?.name })}</h1>
          <button type="button" onClick={logout} className="key px-4 py-2 text-sm">
            {t('auth.logout')}
          </button>
        </div>

        <div className="mt-10 grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          <form onSubmit={submit}>
            <h2 className="text-2xl">{t('booking.requestTitle')}</h2>
            <p className="mt-2 mb-6 text-muted">{t('booking.requestText', { hours: p(contact.hours), city: p(contact.city) })}</p>
            <div className="grid grid-cols-2 gap-4">
              <LessonFields
                id={id}
                value={form}
                onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
                errors={error instanceof ApiError ? error.fields : {}}
                durations={[60, 90, 120]}
                minDate={todayIn(contact.timezone)}
              />
              <Field id={`${id}-note`} label={t('contact.note')} className="col-span-2">
                <textarea id={`${id}-note`} rows={3} maxLength={500} value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} placeholder={t('contact.notePlaceholder')} className="field" />
              </Field>
            </div>
            <div className="mt-5 space-y-4">
              <FormError error={error} known={['subjects', 'date', 'time', 'duration']} />
              <button type="submit" disabled={busy} className="key w-full border-transparent bg-ink py-3 text-bg">
                {t(busy ? 'auth.wait' : 'booking.send')}
              </button>
              <p role="status" className="text-good">
                {sent && t('booking.sent')}
              </p>
            </div>
          </form>

          <div>
            <h2 className="text-2xl">{t('booking.listTitle')}</h2>
            {loadFailed && (
              <p role="alert" className="mt-6 text-bad">
                {t('errors.offline')}{' '}
                <button type="button" onClick={load} className="underline underline-offset-4">
                  {t('errors.retry')}
                </button>
              </p>
            )}
            {!bookings && !loadFailed && <div aria-busy="true" className="mt-6 h-40 animate-pulse rounded-lg bg-surface-2" />}
            {bookings?.length === 0 && <p className="mt-6 text-muted">{t('booking.empty')}</p>}
            <ul className="mt-6 divide-y divide-line border-y border-line empty:hidden">
              {bookings?.map((b) => (
                <li key={b.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-5">
                  <div>
                    <p className="font-medium">{text.subject(b)}</p>
                    <p className="text-muted">
                      {text.when(b)}, <bdi dir="ltr">{text.hours(b)}</bdi>
                    </p>
                    {text.details(b) && <p className="text-sm text-muted">{text.details(b)}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    {b.status === 'pending' && (
                      <button type="button" onClick={() => void withdraw(b)} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
                        {t('booking.withdraw')}
                      </button>
                    )}
                    <span className={`rounded-md px-2.5 py-1 text-sm font-medium ${TONE[b.status]}`}>{t(`status.${b.status}`)}</span>
                  </div>
                </li>
              ))}
            </ul>
            {bookings?.some((b) => b.status === 'confirmed') && (
              <div className="mt-8">
                <p className="mb-4 max-w-md text-muted">{t('whish.when')}</p>
                <WhishButton />
              </div>
            )}
          </div>
        </div>

        {user && <MyReview name={user.name} />}
      </section>
    </>
  )
}
