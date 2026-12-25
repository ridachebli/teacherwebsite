import { LiveFigure } from '../components/live/LiveFigure'
import { WaveSliderDemo } from '../components/teaching/WaveSliderDemo'
import { CtaBand } from '../components/ui/CtaBand'
import { Icon } from '../components/ui/Icon'
import { PageHero } from '../components/ui/PageHero'
import { Reveal } from '../components/ui/Reveal'
import { Section } from '../components/ui/Section'
import { Seo } from '../components/ui/Seo'
import { topicField } from '../components/ui/tones'
import { useContent } from '../content/context'
import { CATEGORIES, type Category, type Subject } from '../content/types'
import { useHashScroll } from '../lib/useHashScroll'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'

const FIELDS: Record<Category, string> = { math: '', physics: 'bg-surface-2', cs: '' }

export default function Subjects() {
  const { content } = useContent()
  const { t, p } = useLocalized()
  const brand = useBrand()
  const s = content.settings
  useHashScroll()

  return (
    <>
      <Seo title={t('seo.subjects')} description={t('subjects.intro')} brand={brand} />
      <PageHero title={t('subjects.title')} intro={t('subjects.intro')} form="books" />

      {CATEGORIES.map((cat) => {
        const list = content.subjects.filter((x) => x.category === cat)
        if (!list.length) return null
        return (
          <Section key={cat} id={cat} className={FIELDS[cat]}>
            <h2 className="display-section mb-10">{t(`common.${cat}`)}</h2>
            <div className={`grid gap-8 ${list.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
              {list.map((subject, i) => (
                <Reveal key={subject.slug} delay={i * 0.09} className="h-full">
                  <Bench subject={subject} />
                </Reveal>
              ))}
            </div>
          </Section>
        )
      })}

      {/* ---------- Levels as points on an axis ---------- */}
      <Section title={t('subjects.levelsTitle')}>
        <ol className="relative grid gap-8 ps-14 md:grid-cols-4 md:gap-4 md:ps-0 md:pt-16">
          <span aria-hidden="true" className="absolute inset-y-0 start-5 w-px bg-line md:inset-x-0 md:top-2 md:bottom-auto md:h-px md:w-full" />
          {s.levels.map((l, i) => (
            <Reveal key={l.slug} as="li" delay={i * 0.1} className="relative">
              <span
                aria-hidden="true"
                className={"absolute -start-[2.6rem] top-1.5 size-4 rounded-full border-2 border-bg bg-pop-butter md:start-0 md:-top-[3.5rem]"}
              />
              <h3 className="text-2xl">{p(l.name)}</h3>
            </Reveal>
          ))}
        </ol>

        <h2 className="display-section mt-24 mb-10">{t('subjects.formatsTitle')}</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {s.formats.map((f, i) => (
            <Reveal key={f.slug} delay={i * 0.1}>
              <div className={`h-full rounded-xl p-8 sm:p-10 ${i ? 'bg-butter' : 'bg-lavender'}`}>
                <Icon of={f.icon} className="size-8" strokeWidth={1.6} />
                <h3 className="mt-6 text-3xl">{p(f.name)}</h3>
                <p className="mt-3 max-w-md text-lg text-muted">{p(f.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="on-board" title={t('subjects.demoTitle')} intro={t('subjects.demoText')}>
        <WaveSliderDemo />
      </Section>

      <CtaBand />
    </>
  )
}

/** One topic with its experiment running on top. */
function Bench({ subject }: { subject: Subject }) {
  const { t, p, pl } = useLocalized()
  const [field, accent] = topicField(subject.category)
  return (
    <article className="slab flex h-full flex-col overflow-hidden">
      <div className={`aspect-[4/3] border-b border-line p-6 ${field}`}>
        <LiveFigure slug={subject.slug} accent={accent} className="size-full" />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-2xl">{p(subject.name)}</h3>
        <p className="mt-3 text-muted">{p(subject.description)}</p>
        <ul className="mt-4 mb-5 list-disc space-y-1 ps-5 marker:text-pop-butter">
          {pl(subject.topics).map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
        <p className="mt-auto border-t border-line pt-4 text-sm text-muted">{t(`lab.hints.${subject.slug}`, { defaultValue: '' })}</p>
      </div>
    </article>
  )
}
