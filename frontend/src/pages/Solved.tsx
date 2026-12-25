import { FileDown } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { WhatsAppIcon } from '../components/layout/WhatsAppIcon'
import { Button } from '../components/ui/Button'
import { Headline } from '../components/ui/Headline'
import { MathGlyph } from '../components/ui/MathGlyph'
import { Reveal } from '../components/ui/Reveal'
import { Seo } from '../components/ui/Seo'
import type { Category } from '../content/types'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'
import { useWhatsApp } from '../lib/useWhatsApp'

/** Upper and lower limits, stacked */
const Limits = () => (
  <span className="mx-0.5 inline-flex flex-col align-middle text-[0.55em] leading-[1.35]">
    <span>1</span>
    <span>0</span>
  </span>
)

const SHEETS: { category: Category; problem: ReactNode; steps: ReactNode[]; answer: string; pop: string; ink: string; tilt: number }[] = [
  { category: 'math', problem: <><MathGlyph s="∫" className="inline size-[1.5em]" /><Limits /> x² dx</>, steps: [<>= [ x³ / 3 ]<Limits /></>, '= 1³/3 − 0³/3'], answer: '1/3', pop: '#dfe8e1', ink: '#1f5a49', tilt: -1 },
  { category: 'physics', problem: 'F = 10 N, m = 2 kg', steps: ['F = m · a', 'a = F / m = 10 / 2'], answer: '5 m/s²', pop: '#efe1d2', ink: '#7d3a26', tilt: 0.8 },
  { category: 'cs', problem: '192.168.1.0/26', steps: ['32 − 26 = 6 bits', 'hosts = 2⁶ − 2'], answer: '62', pop: '#dfe6e8', ink: '#2c4d5e', tilt: -0.6 },
]

/**
 * Coming soon: solved problems to download. Until the PDFs exist, a slot
 * prints three sample sheets whose answer stays covered until you ask.
 */
export default function Solved() {
  const { t } = useLocalized()
  const { link, tutor } = useWhatsApp()
  const brand = useBrand()
  const reduce = useReducedMotion()

  return (
    <>
      <Seo title={t('seo.solved')} description={t('solved.text')} brand={brand} />

      <section className="on-board overflow-x-clip pt-32 pb-24 sm:pt-36">
        <div className="wrap">
          <div className="grid items-end gap-x-12 gap-y-10 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <h1 className="display-page">
                <Headline text={t('solved.title')} />
              </h1>
              {/* rubber stamp */}
              <motion.p
                initial={reduce ? false : { scale: 1.25, opacity: 0, rotate: -8 }}
                animate={{ scale: 1, opacity: 1, rotate: -3 }}
                transition={{ delay: 0.75, type: 'spring', stiffness: 300, damping: 30 }}
                className="mt-8 inline-block rounded-md border-2 border-pop-butter px-5 py-2 font-display text-2xl text-pop-butter sm:text-4xl"
              >
                {t('solved.soon')}
              </motion.p>
            </div>
            <div className="lg:pb-3">
              <p className="max-w-md text-xl font-normal">{t('solved.text')}</p>
              <p className="mt-4 max-w-md text-xl font-medium text-pop-butter">{t('solved.try')}</p>
            </div>
          </div>

          {/* the slot the sheets come out of */}
          <div aria-hidden="true" className="relative z-10 mt-16 h-4 rounded-full border border-line bg-[#081713]" />
          <div className="-mt-2 grid gap-x-8 gap-y-6 overflow-hidden px-4 pb-10 sm:px-8 md:grid-cols-3">
            {SHEETS.map((sheet, i) => (
              <Sheet key={sheet.category} sheet={sheet} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface-2 py-24 sm:py-32">
        <Reveal className="wrap grid items-center gap-10 lg:grid-cols-[1.4fr_auto]">
          <div>
            <h2 className="display-section">{t('solved.askTitle')}</h2>
            <p className="mt-5 max-w-xl text-xl font-normal">{t('solved.askText')}</p>
          </div>
          <Button href={link(t('solved.askMessage', { tutor }))} size="lg" className="justify-self-start">
            <WhatsAppIcon className="size-6" />
            {t('solved.ask')}
          </Button>
        </Reveal>
      </section>
    </>
  )
}

function Sheet({ sheet, index }: { sheet: (typeof SHEETS)[number]; index: number }) {
  const { t } = useLocalized()
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(false)
  const start = 0.5 + index * 0.45

  return (
    <motion.article
      initial={reduce ? false : { y: '-102%' }}
      // paper feeds out in jerks, line by line
      animate={{ y: ['-102%', '-74%', '-70%', '-38%', '-34%', '0%'] }}
      transition={reduce ? { duration: 0 } : { delay: start, duration: 1.9, times: [0, 0.22, 0.32, 0.55, 0.66, 1], ease: 'easeInOut' }}
      whileHover={reduce ? undefined : { rotate: sheet.tilt }}
      style={{ transformOrigin: '50% 0' }}
      className="flex min-h-105 flex-col bg-[#fffdf7] px-7 pt-14 pb-7 text-[#15241f]"
    >
      <h2 className="text-2xl">{t(`common.${sheet.category}`)}</h2>
      <div className="mt-6 flex-1 font-display text-2xl font-medium" dir="ltr">
        <p className="text-[1.7rem] font-semibold whitespace-nowrap">{sheet.problem}</p>
        <ol className="mt-5 space-y-2">
          {sheet.steps.map((step, i) => (
            <motion.li
              key={i}
              initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
              animate={{ clipPath: 'inset(0 0% 0 0)' }}
              transition={{ delay: start + 1.9 + i * 0.6, duration: 0.6, ease: 'linear' }}
            >
              {step}
            </motion.li>
          ))}
        </ol>
        <div className="mt-5 flex items-center gap-3">
          <span>=</span>
          <div className="relative min-w-44">
            <p className={`text-4xl font-semibold ${shown ? '' : 'invisible'}`} style={{ color: sheet.ink }} aria-live="polite">
              {sheet.answer}
            </p>
            {/* a paper flap that swings off the answer */}
            <motion.button
              type="button"
              onClick={() => setShown(true)}
              animate={shown ? { rotate: 96, y: 260, opacity: 0 } : { rotate: 0, y: 0, opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.7, ease: [0.5, 0, 0.9, 0.5] }}
              style={{ transformOrigin: '0 0', background: sheet.pop, visibility: shown && reduce ? 'hidden' : 'visible' }}
              className={`absolute inset-x-0 -inset-y-1.5 rounded-lg px-4 font-sans text-base font-medium whitespace-nowrap ${shown ? 'pointer-events-none' : ''}`}
              tabIndex={shown ? -1 : 0}
              aria-hidden={shown}
            >
              {t('solved.reveal')}
            </motion.button>
          </div>
        </div>
      </div>
      <p className="mt-8 flex items-center gap-2 border-t border-dashed border-[#15241f]/25 pt-4 pb-3 font-medium">
        <FileDown className="size-5" aria-hidden="true" />
        {t('solved.pdf')}
      </p>
    </motion.article>
  )
}
