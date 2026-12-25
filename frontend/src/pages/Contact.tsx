import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { WhatsAppIcon } from '../components/layout/WhatsAppIcon'
import { Button } from '../components/ui/Button'
import { FaqList } from '../components/ui/FaqList'
import { PageHero } from '../components/ui/PageHero'
import { Reveal } from '../components/ui/Reveal'
import { Section } from '../components/ui/Section'
import { Seo } from '../components/ui/Seo'
import { SubjectPicker } from '../components/ui/SubjectPicker'
import { useContent } from '../content/context'
import type { Category } from '../content/types'
import { useHashScroll } from '../lib/useHashScroll'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'
import { useWhatsApp } from '../lib/useWhatsApp'

/** "14:05" in the tutor's timezone, refreshed every 30 s. */
function useLocalTime(timeZone: string, locale: string) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])
  try {
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone }).format(now)
  } catch {
    return '' // invalid timezone in settings
  }
}

const field = 'field'
const plainLink = 'underline-offset-4 hover:underline'

export default function Contact() {
  const { content } = useContent()
  const { t, p, list, lang, locale } = useLocalized()
  const { link, defaultLink, tutor } = useWhatsApp()
  const brand = useBrand()
  const s = content.settings
  const c = s.contact
  const time = useLocalTime(c.timezone, locale)
  const ids = { name: useId(), level: useId(), format: useId(), note: useId() }
  useHashScroll()

  const [form, setForm] = useState({ name: '', level: '', format: '', note: '' })
  const [subjects, setSubjects] = useState<Category[]>([])
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const message = useMemo(() => {
    const level = s.levels.find((x) => x.slug === form.level)
    const format = s.formats.find((x) => x.slug === form.format)
    // Only mention level/format when the visitor picked them: " (High school, Online)"
    const picked = [level && p(level.name), format && p(format.name)].filter(Boolean)
    let text = t('whatsapp.builder', {
      tutor,
      intro: form.name.trim() ? t('whatsapp.introName', { name: form.name.trim() }) : '',
      subject: subjects.length ? list(subjects.map((x) => t(`common.${x}`))) : t('whatsapp.anything'),
      details: picked.length ? ` (${picked.join(lang === 'ar' ? '، ' : ', ')})` : '',
    })
    if (form.note.trim()) text += `\n\n${form.note.trim()}`
    return text
  }, [form, subjects, s.levels, s.formats, t, p, list, lang, tutor])

  return (
    <>
      <Seo title={t('seo.contact')} description={t('contact.intro')} brand={brand} />
      <PageHero title={t('contact.title')} intro={t('contact.intro')} form="cup" />

      <section className="overflow-x-clip py-20 sm:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          {/* ---------- WhatsApp message builder ---------- */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              window.open(link(message), '_blank', 'noopener,noreferrer')
            }}
          >
            <h2 className="mb-8 text-3xl sm:text-4xl">{t('contact.builderTitle')}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={ids.name} label={t('contact.yourName')} className="sm:col-span-2">
                <input id={ids.name} value={form.name} onChange={set('name')} placeholder={t('contact.yourNamePlaceholder')} className={field} autoComplete="name" maxLength={60} />
              </Field>
              <SubjectPicker value={subjects} onChange={setSubjects} className="sm:col-span-2" />
              <Field id={ids.level} label={t('contact.level')}>
                <select id={ids.level} value={form.level} onChange={set('level')} className={field}>
                  <option value="">{t('contact.any')}</option>
                  {s.levels.map((x) => (
                    <option key={x.slug} value={x.slug}>
                      {p(x.name)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id={ids.format} label={t('contact.format')}>
                <select id={ids.format} value={form.format} onChange={set('format')} className={field}>
                  <option value="">{t('contact.any')}</option>
                  {s.formats.map((x) => (
                    <option key={x.slug} value={x.slug}>
                      {p(x.name)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id={ids.note} label={t('contact.note')} className="sm:col-span-2">
                <textarea id={ids.note} value={form.note} onChange={set('note')} placeholder={t('contact.notePlaceholder')} rows={3} maxLength={500} className={`${field} resize-y`} />
              </Field>
            </div>

            <p className="mt-8 mb-2 text-sm font-medium">{t('contact.preview')}</p>
            <div className="rounded-xl bg-surface-2 p-5">
              <p
                className="ms-auto max-w-md rounded-lg rounded-ee-none bg-[#d9fdd3] px-4 py-3 whitespace-pre-line text-[#1b2a22]"
                aria-live="polite"
              >
                {message}
              </p>
            </div>

            <Button type="submit" variant="whatsapp" size="lg" className="mt-6 w-full">
              <WhatsAppIcon className="size-6" />
              {t('common.openWhatsapp')}
            </Button>
            <Button to="/account" variant="secondary" size="lg" className="mt-3 w-full">
              {t('booking.online')}
            </Button>
          </form>

          {/* ---------- Direct contact info ---------- */}
          <div>
            <Reveal className="rounded-xl bg-lavender p-7 sm:p-9 lg:sticky lg:top-24">
              <h2 className="mb-7 text-3xl">{t('contact.infoTitle')}</h2>
              <dl className="space-y-5">
                <InfoRow label={t('contact.whatsapp')}>
                  <a href={defaultLink} target="_blank" rel="noopener noreferrer" className={plainLink} dir="ltr">
                    {c.phone}
                  </a>
                </InfoRow>
                <InfoRow label={t('contact.phone')}>
                  <a href={`tel:${c.phone.replace(/\s/g, '')}`} className={plainLink} dir="ltr">
                    {c.phone}
                  </a>
                </InfoRow>
                {c.email && (
                <InfoRow label={t('contact.email')}>
                  <a href={`mailto:${c.email}`} className={`break-all ${plainLink}`} dir="ltr">
                    {c.email}
                  </a>
                </InfoRow>
                )}
                <InfoRow label={t('contact.area')}>{p(c.area)}</InfoRow>
                <InfoRow label={t('contact.hours')}>{p(c.hours)}</InfoRow>
              </dl>
              {time && <p className="mt-8 border-t border-line pt-5">{t('contact.localTime', { city: p(c.city), time })}</p>}
            </Reveal>
          </div>
        </div>
      </section>

      <Section id="faq" title={t('contact.faqTitle')} className="bg-surface-2">
        <FaqList faqs={content.faqs} />
      </Section>
    </>
  )
}

function Field({ id, label, className = '', children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-xl">{children}</dd>
    </div>
  )
}
