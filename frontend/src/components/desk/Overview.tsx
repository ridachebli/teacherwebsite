import { ArrowRight } from 'lucide-react'
import type { Booking, Overview as Data } from '../../lib/api'
import { formatDay } from '../../lib/dates'
import { useLocalized } from '../../lib/useLocalized'
import { useBookingText } from './useBookingText'

interface Props {
  data: Data
  today: string
  onOpen: (b: Booking) => void
  onTab: (tab: 'requests' | 'reviews' | 'students') => void
}

/** The first thing the tutor sees: what is next, what waits for an answer, how busy the weeks are. */
export function Overview({ data, today, onOpen, onTab }: Props) {
  const { t, num, locale } = useLocalized()
  const text = useBookingText()
  const { next, counts, weeks } = data
  const most = Math.max(4, ...weeks.map((w) => w.sessions))
  const nowWeek = weeks.reduce((a, w) => (w.monday <= today ? w.monday : a), '')
  const waiting = [
    { tab: 'requests', n: counts.pending, label: t('desk.waitingRequests') },
    { tab: 'reviews', n: counts.reviews, label: t('desk.waitingReviews') },
  ] as const

  return (
    <div className="space-y-12">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="on-board flex min-h-64 flex-col rounded-xl p-7 sm:p-9">
          <h2 className="font-sans text-base font-medium tracking-normal text-muted">{t('desk.next')}</h2>
          {next ? (
            <>
              <p className="mt-4 font-display text-4xl" dir="auto">
                {next.student_name}
              </p>
              <p className="mt-2 text-lg text-muted">{[text.subject(next), text.details(next)].filter(Boolean).join(' · ')}</p>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-5 pt-8">
                <p className="text-lg">
                  {next.date === today ? t('desk.today') : text.when(next)}
                  <br />
                  <bdi dir="ltr" className="font-display text-3xl text-pop-butter tabular-nums">
                    {text.hours(next)}
                  </bdi>
                </p>
                <button type="button" onClick={() => onOpen(next)} className="key h-10 px-4 text-sm">
                  {t('desk.open')}
                </button>
              </div>
            </>
          ) : (
            <p className="mt-4 max-w-sm text-xl">{t('desk.nothingNext')}</p>
          )}
        </section>

        <section className="slab flex flex-col p-7 sm:p-9">
          <h2 className="font-sans text-base font-medium tracking-normal text-muted">{t('desk.waiting')}</h2>
          <ul className="mt-3 divide-y divide-line">
            {waiting.map((w) => (
              <li key={w.tab}>
                <button type="button" onClick={() => onTab(w.tab)} className="group flex w-full items-center gap-5 py-5 text-start">
                  <span className={`min-w-10 font-display text-4xl tabular-nums ${w.n ? '' : 'text-muted'}`}>{num(w.n)}</span>
                  <span className="flex-1 text-lg">{w.label}</span>
                  <ArrowRight className="size-5 text-muted transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-2xl">{t('desk.weeksTitle')}</h2>
          <ol className="mt-8 flex h-56 items-stretch gap-3 sm:gap-5">
            {weeks.map((w) => {
              const now = w.monday === nowWeek
              return (
                <li key={w.monday} className="flex min-w-0 flex-1 flex-col items-center">
                  <div className="flex w-full flex-1 flex-col items-center justify-end border-b border-line">
                    <span className={`mb-1.5 text-sm tabular-nums ${now ? 'font-medium' : 'text-muted'}`}>{num(w.sessions)}</span>
                    <span aria-hidden="true" className={`w-full max-w-12 rounded-t-sm ${now ? 'bg-pop-butter' : w.monday > nowWeek ? 'bg-pop-mint/45' : 'bg-pop-mint'}`} style={{ height: `${(w.sessions / most) * 82}%` }} />
                  </div>
                  <span className={`mt-2 h-10 text-center text-xs sm:text-sm ${now ? 'font-medium' : 'text-muted'}`}>{now ? t('desk.thisWeek') : formatDay(w.monday, locale, { day: 'numeric', month: 'short' })}</span>
                </li>
              )
            })}
          </ol>
        </section>

        <section>
          <h2 className="text-2xl">{t('desk.thisWeek')}</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {[
              [t('desk.sessions'), num(counts.week_sessions)],
              [t('desk.hours'), num(counts.week_minutes / 60, { maximumFractionDigits: 1 })],
              [t('desk.accounts'), num(counts.students)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-lg text-muted">{label}</dt>
                <dd className="font-display text-3xl tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section>
        <h2 className="text-2xl">{t('desk.todayTitle')}</h2>
        {data.today.length ? (
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {data.today.map((b) => (
              <li key={b.id}>
                <button type="button" onClick={() => onOpen(b)} className="grid w-full gap-x-8 gap-y-1 py-5 text-start transition-colors hover:bg-surface-2 sm:grid-cols-[9rem_1fr_1.4fr] sm:px-3">
                  <bdi dir="ltr" className="font-medium tabular-nums rtl:text-end">
                    {text.hours(b)}
                  </bdi>
                  <span className="text-lg font-medium">
                    <bdi>{b.student_name}</bdi>
                  </span>
                  <span className="text-muted">{[text.subject(b), text.details(b)].filter(Boolean).join(' · ')}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-lg text-muted">{t('desk.freeToday')}</p>
        )}
      </section>
    </div>
  )
}
