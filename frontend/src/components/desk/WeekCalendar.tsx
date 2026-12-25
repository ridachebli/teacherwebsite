import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Booking } from '../../lib/api'
import { addDays, formatDay, toMinutes, toTime } from '../../lib/dates'
import { useLocalized } from '../../lib/useLocalized'
import { useBookingText } from './useBookingText'

const ROW = 52 // px per hour

interface Props {
  monday: string
  today: string
  bookings: Booking[] | null
  onWeek: (monday: string) => void
  onToday: () => void
  onPick: (b: Booking) => void
  onEmpty: (date: string, time: string) => void
}

/** A week on the wall. Click an empty hour to add a session, or a session to open it. */
export function WeekCalendar({ monday, today, bookings, onWeek, onToday, onPick, onEmpty }: Props) {
  const { t, locale } = useLocalized()
  const text = useBookingText()
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const list = bookings ?? []

  // 9:00 to 22:00, stretched when a session falls outside
  const first = Math.min(9, ...list.map((b) => Math.floor(toMinutes(b.time) / 60)))
  const last = Math.min(24, Math.max(22, ...list.map((b) => Math.ceil((toMinutes(b.time) + b.duration) / 60))))
  const hours = Array.from({ length: last - first }, (_, i) => first + i)

  const block = (b: Booking) =>
    `rounded-md border px-2 py-1 text-start transition-colors ${b.status === 'confirmed' ? 'border-transparent bg-board text-[#f2f3ea] hover:bg-[#1d463c]' : 'border-dashed border-pop-butter bg-butter text-butter-ink hover:border-solid'}`

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <h2 className="me-auto text-2xl">
          {formatDay(monday, locale, { day: 'numeric', month: 'long' })} – {formatDay(days[6], locale, { day: 'numeric', month: 'long', year: 'numeric' })}
        </h2>
        <button type="button" onClick={onToday} className="key h-10 px-4 text-sm">
          {t('desk.today')}
        </button>
        <button type="button" onClick={() => onWeek(addDays(monday, -7))} aria-label={t('desk.prevWeek')} className="key size-10">
          <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onWeek(addDays(monday, 7))} aria-label={t('desk.nextWeek')} className="key size-10">
          <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      </div>

      {/* wide screens: the grid */}
      <div aria-busy={!bookings} className={`hidden overflow-hidden rounded-xl border border-line bg-surface md:block ${bookings ? '' : 'opacity-60'}`}>
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b border-line">
          <span />
          {days.map((d) => (
            <div key={d} aria-current={d === today ? 'date' : undefined} className="border-s border-line py-2.5 text-center">
              <p className="text-sm text-muted">{formatDay(d, locale, { weekday: 'short' })}</p>
              <p className={`mx-auto grid size-8 place-items-center rounded-full font-medium tabular-nums ${d === today ? 'bg-ink text-bg' : ''}`}>{formatDay(d, locale, { day: 'numeric' })}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
          <div>
            {hours.map((h) => (
              <p key={h} style={{ height: ROW }} className="pe-2 pt-1 text-end text-xs text-muted tabular-nums" dir="ltr">
                {toTime(h * 60)}
              </p>
            ))}
          </div>
          {days.map((d) => (
            <div key={d} className="relative border-s border-line">
              {hours.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onEmpty(d, toTime(h * 60))}
                  aria-label={t('desk.addAt', { day: formatDay(d, locale, { weekday: 'long', day: 'numeric' }), time: toTime(h * 60) })}
                  style={{ height: ROW }}
                  className="block w-full border-b border-line/60 transition-colors hover:bg-surface-2"
                />
              ))}
              {list
                .filter((b) => b.date === d)
                .map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onPick(b)}
                    style={{ top: ((toMinutes(b.time) - first * 60) / 60) * ROW + 1, height: Math.max(24, (b.duration / 60) * ROW - 3) }}
                    // a request may overlap a session: keep both readable
                    className={`absolute overflow-hidden text-xs leading-snug ${b.status === 'pending' ? 'z-10 start-1/4 end-0.5' : 'inset-x-0.5'} ${block(b)}`}
                  >
                    <span className="block truncate font-medium">{b.student_name}</span>
                    <span className="block truncate opacity-80">{text.subject(b)}</span>
                    {b.status === 'pending' && <span className="sr-only">{t('status.pending')}</span>}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* phones: the same week as a list */}
      <ol className="divide-y divide-line border-y border-line md:hidden">
        {days.map((d) => (
          <li key={d} className="grid grid-cols-[3.5rem_1fr] gap-3 py-3">
            <button type="button" onClick={() => onEmpty(d, '16:00')} aria-label={t('desk.addAt', { day: formatDay(d, locale, { weekday: 'long', day: 'numeric' }), time: '' })} className="self-start text-center">
              <span className="block text-sm text-muted">{formatDay(d, locale, { weekday: 'short' })}</span>
              <span className={`mx-auto grid size-9 place-items-center rounded-full font-medium ${d === today ? 'bg-ink text-bg' : ''}`}>{formatDay(d, locale, { day: 'numeric' })}</span>
            </button>
            <div className="space-y-2 self-center">
              {list
                .filter((b) => b.date === d)
                .map((b) => (
                  <button key={b.id} type="button" onClick={() => onPick(b)} className={`flex w-full items-baseline gap-3 text-sm ${block(b)}`}>
                    <span dir="ltr" className="tabular-nums">
                      {text.hours(b)}
                    </span>
                    <span className="min-w-0 truncate font-medium">{b.student_name}</span>
                  </button>
                ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
