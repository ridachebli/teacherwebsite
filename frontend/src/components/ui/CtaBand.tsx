import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { WhatsAppIcon } from '../layout/WhatsAppIcon'
import { LiveFigure } from '../live/LiveFigure'
import { Button } from './Button'
import { Reveal } from './Reveal'

/** Closing call to action: a swarm in orbit around the booking button. */
export function CtaBand() {
  const { t } = useLocalized()
  const { defaultLink } = useWhatsApp()

  return (
    <section className="on-board relative grid min-h-[76svh] place-items-center overflow-hidden py-24 text-center">
      <LiveFigure slug="swarm" accent="--pop-butter" listenOnParent className="absolute inset-0 size-full" />
      <Reveal className="wrap relative flex flex-col items-center">
        <h2 className="display-page max-w-4xl">{t('home.ctaTitle')}</h2>
        <p className="mt-6 max-w-lg text-xl text-muted">{t('home.ctaText')}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button href={defaultLink} size="lg">
          <WhatsAppIcon className="size-6" />
          {t('common.book')}
        </Button>
        <Button to="/account" variant="secondary" size="lg">
          {t('booking.online')}
        </Button>
        </div>
        <p className="mt-10 text-sm text-muted">{t('swarm.hint')}</p>
      </Reveal>
    </section>
  )
}
