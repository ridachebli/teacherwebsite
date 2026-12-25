import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useContent } from '../../content/context'
import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { WhatsAppIcon } from '../layout/WhatsAppIcon'

/** Ways to place three sessions in a week, Monday = 0: the student picks the days. */
const WEEKS = [
  [0, 2, 4],
  [1, 3, 5],
  [0, 3, 5],
  [1, 2, 4],
]
const MONDAY = Date.UTC(2024, 0, 1)

/** The special offer. Switched on and off with settings.offer.active in the content. */
export function OfferBand() {
  const { content } = useContent()
  const { t, p, money, locale } = useLocalized()
  const { link, tutor } = useWhatsApp()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { amount: 0.4 })
  const reduce = useReducedMotion()
  const [week, setWeek] = useState(0)
  const offer = content.settings.offer

  useEffect(() => {
    if (!seen || reduce) return
    const id = setInterval(() => setWeek((w) => (w + 1) % WEEKS.length), 2600)
    return () => clearInterval(id)
  }, [seen, reduce])

  if (!offer?.active) return null
  const name = p(offer.name)
  const price = money(offer.price, offer.currency)
  const day = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })

  return (
    <section aria-labelledby="offer-title" className="bg-[#e2b65a] py-14 text-[#15241f] sm:py-20">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <p className="text-lg font-medium">{t('offer.label')}</p>
          <h2 id="offer-title" className="mt-3 text-4xl sm:text-5xl">
            {name}
          </h2>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-7xl leading-none font-medium tracking-tight sm:text-8xl">{price}</span>
            <span className="text-2xl">{t('offer.perMonth')}</span>
          </p>
          <a
            href={link(t('whatsapp.offer', { tutor, name, price }))}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-9 inline-flex items-center gap-2.5 rounded-lg bg-[#15241f] px-7 py-4 text-lg font-medium text-[#f7f3e8] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-[#15241f] active:translate-y-0"
          >
            <WhatsAppIcon className="size-5" />
            {t('offer.reserve')}
          </a>
        </div>

        {/* three sessions finding their days */}
        <div ref={ref} aria-hidden="true" className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {Array.from({ length: 7 }, (_, d) => (
            <div key={d} className="text-center">
              <span className="block truncate text-xs font-medium sm:text-sm">{day.format(MONDAY + d * 86_400_000)}</span>
              <span className="mt-2 block h-28 rounded-lg border border-[#15241f]/30 sm:h-40" />
            </div>
          ))}
          <div className="pointer-events-none col-span-7 -mt-[7.375rem] grid grid-cols-7 gap-1.5 sm:-mt-[10.625rem] sm:gap-2.5">
            {WEEKS[week].map((d, i) => (
              <motion.span
                key={i}
                layout={!reduce}
                transition={{ type: 'spring', stiffness: 170, damping: 19, delay: i * 0.09 }}
                style={{ gridColumnStart: d + 1, gridRowStart: 1 }}
                className="grid h-28 place-items-center rounded-lg bg-[#15241f] font-display text-2xl text-[#e2b65a] sm:h-40 sm:text-4xl"
              >
                {new Intl.NumberFormat(locale).format(i + 1)}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
