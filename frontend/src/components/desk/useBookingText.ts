import { useContent } from '../../content/context'
import type { Booking } from '../../lib/api'
import { formatDay, toMinutes, toTime } from '../../lib/dates'
import { useLocalized } from '../../lib/useLocalized'

/** Readable names and times for a booking. */
export function useBookingText() {
  const { content } = useContent()
  const { t, p, list, locale, lang } = useLocalized()
  const s = content.settings
  const subject = (b: Booking) => (b.subjects.length ? list(b.subjects.map((x) => t(`common.${x}`))) : t('booking.lesson'))
  return {
    subject,
    when: (b: Booking) => formatDay(b.date, locale, { weekday: 'long', day: 'numeric', month: 'long' }),
    hours: (b: Booking) => `${b.time} – ${toTime(toMinutes(b.time) + b.duration)}`,
    details: (b: Booking) =>
      [s.levels.find((x) => x.slug === b.level)?.name, s.formats.find((x) => x.slug === b.format)?.name]
        .filter((x) => x !== undefined)
        .map((x) => p(x))
        .join(lang === 'ar' ? '، ' : ', '),
  }
}
