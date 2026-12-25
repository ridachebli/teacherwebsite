import { Check, Copy, Smartphone, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useContent } from '../../content/context'
import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { WhatsAppIcon } from '../layout/WhatsAppIcon'
import { Button } from '../ui/Button'

// The store page opens on "Open" when the app is installed. Whish offers no link that starts the app with a number.
const STORE = {
  android: 'https://play.google.com/store/apps/details?id=money.whish.android',
  ios: 'https://apps.apple.com/lb/app/whish-money/id1284243483',
}

/** The store page for this phone, or nothing on a computer. */
function storeLink() {
  if (/android/i.test(navigator.userAgent)) return STORE.android
  // iPads present themselves as Macs, but have a touch screen
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return STORE.ios
  return null
}

/** Pay the tutor with the Whish app: through her payment link, or by sending to her number. */
export function WhishButton() {
  const { content } = useContent()
  const { t } = useLocalized()
  const [open, setOpen] = useState(false)
  const whish = content.settings.contact.whish
  if (!whish?.number) return null

  const label = (
    <>
      <Smartphone className="size-5" strokeWidth={1.75} aria-hidden="true" />
      {t('whish.button')}
    </>
  )
  // only Whish's own address: a mistyped link must never send money elsewhere
  if (whish.link?.startsWith('https://whish.money/app/pay/')) return <Button href={whish.link}>{label}</Button>
  return (
    <>
      <Button onClick={() => setOpen(true)}>{label}</Button>
      {open && <WhishDialog number={whish.number} onClose={() => setOpen(false)} />}
    </>
  )
}

function WhishDialog({ number, onClose }: { number: string; onClose: () => void }) {
  const { t } = useLocalized()
  const { link, tutor } = useWhatsApp()
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState(false)
  const store = storeLink()

  const copy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(number))
      .then(() => setCopied(true))
      .catch(() => setCopied(false)) // no clipboard access: the number is on screen

  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    void copy()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it opens
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby={`${id}-title`}
      className="m-auto max-h-[92svh] w-[min(28rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-line bg-bg p-0 text-start text-base text-ink backdrop:bg-black/50"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h2 id={`${id}-title`} className="text-2xl">
            {t('whish.title')}
          </h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label={t('desk.close')} className="grid size-10 place-items-center rounded-lg hover:bg-surface-2">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p role="status" className="mt-3 text-muted">
          {t(copied ? 'whish.copied' : 'whish.notCopied')}
        </p>
        <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-line bg-surface py-2 ps-5 pe-2">
          <bdi dir="ltr" className="font-display text-2xl tabular-nums select-all">
            {number.replace(/^(\d{2})(\d{3})(\d+)$/, '$1 $2 $3')}
          </bdi>
          <button type="button" onClick={() => void copy()} className="key h-10 px-3.5 text-sm">
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {t(copied ? 'whish.done' : 'whish.copy')}
          </button>
        </div>
        <ol className="mt-6 list-decimal space-y-2 ps-5 marker:text-muted">
          <li>{t('whish.step1')}</li>
          <li>{t('whish.step2')}</li>
          <li>{t('whish.step3')}</li>
        </ol>
        <div className="mt-7 grid gap-3">
          {store && <Button href={store}>{t('whish.open')}</Button>}
          <Button href={link(t('whish.message', { tutor }))} variant="secondary">
            <WhatsAppIcon className="size-5" />
            {t('whish.tell')}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
