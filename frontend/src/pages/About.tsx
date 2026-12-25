import { GraduationCap } from 'lucide-react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { Avatar } from '../components/teaching/Avatar'
import { PendulumDemo } from '../components/teaching/PendulumDemo'
import { CtaBand } from '../components/ui/CtaBand'
import { Icon } from '../components/ui/Icon'
import { PageHero } from '../components/ui/PageHero'
import { Reveal } from '../components/ui/Reveal'
import { Section } from '../components/ui/Section'
import { Seo } from '../components/ui/Seo'
import { StatCounter } from '../components/ui/StatCounter'
import { useContent } from '../content/context'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'

/** A sentence that lights up word by word as it is scrolled through. */
function LitQuote({ text }: { text: string }) {
  const ref = useRef<HTMLQuoteElement>(null)
  const reduce = useReducedMotion()
  const words = text.split(/\s+/)
  const [lit, setLit] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setLit(Math.round(v * words.length)))
  return (
    <blockquote ref={ref} className="font-display text-[clamp(2rem,4.6vw,4.25rem)] leading-[1.12] font-medium tracking-tight text-balance rtl:leading-tight rtl:tracking-normal">
      {words.map((w, i) => (
        <span key={i} className={`transition-opacity duration-500 ${reduce || i < lit ? '' : 'opacity-30'}`}>
          {w}{' '}
        </span>
      ))}
    </blockquote>
  )
}

export default function About() {
  const { content } = useContent()
  const { t, p, pl, num } = useLocalized()
  const brand = useBrand()
  const s = content.settings

  return (
    <>
      <Seo title={t('seo.about')} description={p(s.intro)} brand={brand} />
      <PageHero title={t('about.title', { name: brand })} intro={p(s.title)} form="openBook" />

      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
          <Reveal>
            <div className="mx-auto max-w-md">
              <Avatar photo={s.photo} alt={t('about.photoAlt', { name: brand })} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            {s.education.length > 0 && (
              <ul aria-label={t('about.educationTitle')} className="mb-8 space-y-4 border-b border-line pb-8">
                {s.education.map((e, i) => (
                  <li key={i} className="flex items-start gap-4">
                    <GraduationCap className="mt-1 size-7 shrink-0 text-pop-butter" strokeWidth={1.6} aria-hidden="true" />
                    <div>
                      <p className="font-display text-2xl leading-snug font-medium">{p(e.title)}</p>
                      {(e.place || e.year) && <p className="mt-1 text-muted">{[p(e.place), e.year].filter(Boolean).join(' · ')}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="space-y-5 text-lg leading-relaxed">
              {pl(s.bio).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-6">
              {s.stats.map((stat, i) => (
                <div key={i} className="flex max-w-40 flex-col-reverse justify-end">
                  <dt className="font-medium text-muted">{p(stat.label)}</dt>
                  <dd className="font-display text-5xl font-semibold">
                    <StatCounter value={stat.value} format={(n) => `${num(n)}${stat.suffix ?? ''}`} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Section>

      <section className="bg-butter py-24 sm:py-36">
        <div className="wrap">
          <LitQuote text={p(s.philosophy)} />
        </div>
      </section>

      <Section title={t('about.approachTitle')}>
        <div className="divide-y divide-line border-y border-line">
          {s.approach.map((a, i) => (
            <Reveal key={i} delay={i * 0.1} className="h-full">
              <div className="grid items-baseline gap-x-10 gap-y-2 py-8 md:grid-cols-[2rem_1fr_1.6fr]">
                <Icon of={a.icon} className="size-6 self-center text-pop-butter" strokeWidth={1.75} />
                <h3 className="text-2xl sm:text-3xl">{p(a.title)}</h3>
                <p className="max-w-xl text-lg text-muted">{p(a.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="on-board" title={t('about.demoTitle')} intro={t('about.demoText')}>
        <PendulumDemo />
      </Section>

      <CtaBand />
    </>
  )
}
