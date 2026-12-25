import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { useContent } from '../../content/context'
import { CATEGORIES, type Category } from '../../content/types'
import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { WhatsAppIcon } from '../layout/WhatsAppIcon'
import { CATEGORY_FORM } from '../model/forms'
import { Model3D } from '../model/Model3D'
import { Button } from '../ui/Button'
import { Headline } from '../ui/Headline'

/** An object for each subject: a graph being drawn, a Newton's cradle, a laptop typing code. */
export function HomeHero() {
  const { content } = useContent()
  const { t, p } = useLocalized()
  const { defaultLink } = useWhatsApp()
  const reduce = useReducedMotion()
  const [subject, setSubject] = useState<Category>('math')
  const [auto, setAuto] = useState(true)
  const { form, caption } = CATEGORY_FORM[subject]

  useEffect(() => {
    if (!auto || reduce) return
    const id = setTimeout(() => setSubject((s) => CATEGORIES[(CATEGORIES.indexOf(s) + 1) % CATEGORIES.length]), 7000)
    return () => clearTimeout(id)
  }, [auto, reduce, subject])

  return (
    <section className="on-board relative overflow-hidden pt-16">
      <div className="wrap grid items-center gap-x-20 lg:min-h-svh lg:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10 pt-12 lg:py-24">
          <h1 className="display-hero">
            <Headline text={p(content.settings.headline)} />
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">{p(content.settings.tagline)}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href={defaultLink} size="lg">
              <WhatsAppIcon className="size-5" />
              {t('common.book')}
            </Button>
            <Button to="/subjects" variant="secondary" size="lg">
              {t('common.seeSubjects')}
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-5 py-10 lg:h-[calc(100svh-4rem)] lg:py-14">
          <Model3D form={form} className="h-[38svh] w-full lg:h-auto lg:min-h-0 lg:flex-1" />
            <p key={form} aria-hidden="true" dir="ltr" className="figure-in font-display text-xl text-pop-butter italic">
              {caption}
            </p>
            <div role="group" aria-label={t('models.label')} className="mt-2 flex rounded-lg border border-line bg-board p-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={c === subject}
                  onClick={() => {
                    setAuto(false)
                    setSubject(c)
                  }}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${c === subject ? 'bg-ink text-bg' : 'text-muted hover:text-ink'}`}
                >
                  {t(`common.${c}`)}
                </button>
              ))}
            </div>
        </div>
      </div>
    </section>
  )
}
