import { Pause, Play } from 'lucide-react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { useContent } from '../../content/context'
import { useLocalized } from '../../lib/useLocalized'
import { LiveFigure } from '../live/LiveFigure'
import { Button } from '../ui/Button'
import { topicField } from '../ui/tones'

/** One pinned stage, one live experiment per topic. Scroll or pick a topic. */
export function TopicLab() {
  const { content } = useContent()
  const { t, p } = useLocalized()
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const list = content.subjects
  const n = list.length
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.max(0, Math.min(n - 1, Math.floor(v * n)))))

  const topic = list[active]
  if (!topic) return null
  const [field, accent] = topicField(topic.category)

  const jump = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight) })
  }

  return (
    <section ref={ref} className="relative" style={{ height: `${n * 70 + 100}vh` }}>
      <div className={`sticky top-0 h-svh overflow-hidden pt-22 pb-6 transition-colors duration-700 ${field}`}>
        <div className="wrap grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-x-20 gap-y-3 lg:grid-cols-[0.8fr_1fr]">
          <h2 className="text-2xl sm:text-3xl lg:col-start-1 lg:text-4xl">{t('lab.title')}</h2>

          <div key={topic.slug} className="figure-in min-h-0 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:py-12 lg:pe-10">
            <LiveFigure slug={topic.slug} accent={accent} paused={paused} className="size-full" />
          </div>

          {/* desktop: the whole list, the live one grows */}
          <ul className="hidden self-center lg:col-start-1 lg:row-start-2 lg:block">
            {list.map((x, i) => (
              <li key={x.slug}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={i === active}
                  className={`block w-full origin-left py-1 text-start font-display text-[clamp(1.3rem,2.15vw,2.3rem)] leading-[1.12] font-medium transition duration-500 ease-drop rtl:origin-right ${i === active ? '' : 'opacity-55 hover:opacity-100'}`}
                >
                  {p(x.name)}
                </button>
              </li>
            ))}
          </ul>

          <div className="lg:col-start-1 lg:row-start-3">
            <h3 className="text-3xl lg:hidden">{p(topic.name)}</h3>
            <p className="mt-2 max-w-md text-lg">{p(topic.description)}</p>
            <p className="mt-1 max-w-md text-muted">{t(`lab.hints.${topic.slug}`, { defaultValue: '' })}</p>
            <div className="mt-4 flex items-center gap-3">
              <button type="button" onClick={() => setPaused((v) => !v)} aria-label={paused ? t('lab.play') : t('lab.pause')} className="key size-12 bg-surface">
                {paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
              </button>
              <Button to={`/subjects#${topic.category}`}>{t('lab.more')}</Button>
            </div>
            {/* phones: tap a segment to change experiment */}
            <div className="mt-4 flex gap-1.5 pe-20 lg:hidden">
              {list.map((x, i) => (
                <button key={x.slug} type="button" onClick={() => jump(i)} aria-label={p(x.name)} aria-current={i === active} className="flex-1 py-3">
                  <span className={`block h-1 rounded-full bg-ink transition ${i === active ? '' : 'opacity-25'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
