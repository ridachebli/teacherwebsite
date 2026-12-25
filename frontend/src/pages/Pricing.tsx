import { Check } from 'lucide-react'
import { OfferBand } from '../components/home/OfferBand'
import { WhatsAppIcon } from '../components/layout/WhatsAppIcon'
import { WhishButton } from '../components/pay/WhishButton'
import { Button } from '../components/ui/Button'
import { CtaBand } from '../components/ui/CtaBand'
import { PageHero } from '../components/ui/PageHero'
import { Reveal } from '../components/ui/Reveal'
import { Section } from '../components/ui/Section'
import { Seo } from '../components/ui/Seo'
import { useContent } from '../content/context'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'
import { useWhatsApp } from '../lib/useWhatsApp'

export default function Pricing() {
  const { content } = useContent()
  const { t, p, pl, money } = useLocalized()
  const { link, defaultLink, tutor } = useWhatsApp()
  const brand = useBrand()
  const policies = content.settings.policies

  return (
    <>
      <Seo title={t('seo.pricing')} description={t('pricing.intro')} brand={brand} />
      <PageHero title={t('pricing.title')} intro={t('pricing.intro')} form="calculator" />

      <OfferBand />

      <section className="overflow-x-clip py-20 sm:py-28">
        <div className="wrap">
          <div className="grid overflow-hidden rounded-xl border border-line lg:grid-cols-[1.2fr_1fr]">
            <div className="on-board min-w-0 p-8 sm:p-12 lg:p-14">
              {content.pricing.map((plan) => (
                <article key={plan.slug} className="not-first:mt-12 not-first:border-t not-first:border-line not-first:pt-12">
                  <h2 className="font-sans text-lg font-medium tracking-normal text-muted">{p(plan.name)}</h2>
                  <p className="mt-3 font-display text-7xl leading-none font-medium tracking-tight sm:text-9xl">{money(plan.price, plan.currency)}</p>
                  <ul className="mt-9 mb-10 space-y-3 text-lg">
                    {pl(plan.features).map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <Check className="mt-1.5 size-4 shrink-0 text-pop-butter" strokeWidth={2.5} aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button href={defaultLink} size="lg">
                    <WhatsAppIcon className="size-5" />
                    {t('common.book')}
                  </Button>
                </article>
              ))}
            </div>
            <div className="flex min-w-0 flex-col justify-center border-t border-line bg-surface p-8 sm:p-12 lg:border-s lg:border-t-0 lg:p-14">
              <h2 className="text-3xl sm:text-4xl">{t('pricing.severalTitle')}</h2>
              <p className="mt-5 max-w-md text-lg text-muted">{t('pricing.severalText')}</p>
              <Button href={link(t('whatsapp.plan', { tutor, plan: t('pricing.severalName') }))} variant="secondary" className="mt-9 self-start">
                <WhatsAppIcon className="size-5" />
                {t('pricing.severalAsk')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Section title={t('pricing.policiesTitle')} className="bg-surface-2">
        <dl className="border-t border-line">
          {[
            [t('pricing.cancellationTitle'), p(policies.cancellation)],
            [t('pricing.paymentTitle'), pl(policies.payment_methods).join(' · ')],
          ].map(([name, text]) => (
            <Reveal key={name} className="grid gap-2 border-b border-line py-8 md:grid-cols-[1fr_1.4fr]">
              <dt className="font-display text-2xl font-medium">{name}</dt>
              <dd className="text-lg text-muted">
                {text}
                {name === t('pricing.paymentTitle') && (
                  <div className="mt-5 text-ink">
                    <p className="mb-5 max-w-md text-muted">{t('whish.when')}</p>
                    <WhishButton />
                  </div>
                )}
              </dd>
            </Reveal>
          ))}
        </dl>
      </Section>

      <CtaBand />
    </>
  )
}
