import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useContent } from '../../content/context'
import { NAV } from '../../lib/nav'
import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { SwingName } from './SwingName'

const YEAR = new Date().getFullYear()
const link = 'inline-block transition duration-300 ease-settle hover:translate-x-1.5 hover:text-pop-butter rtl:hover:-translate-x-1.5'

export function Footer() {
  const { content } = useContent()
  const { t, p, lang } = useLocalized()
  const { defaultLink } = useWhatsApp()
  const c = content.settings.contact
  const brand = p(content.settings.brand)

  return (
    <footer className="on-board overflow-hidden pt-20 pb-28 sm:pb-10">
      <div className="wrap">
        <SwingName key={lang} text={brand} splitLetters={lang !== 'ar'} />

        <div className="mt-16 grid gap-10 sm:grid-cols-[1.5fr_1fr_1.2fr]">
          <p className="max-w-sm text-muted">{p(content.settings.tagline)}</p>
          <nav aria-label={t('footer.explore')}>
            <ul className="space-y-2">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className={link}>
                    {t(n.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="space-y-2">
            <li>
              <a href={defaultLink} target="_blank" rel="noopener noreferrer" className={link}>
                {t('contact.whatsapp')}
              </a>
            </li>
            <li>
              <a href={`tel:${c.phone.replace(/\s/g, '')}`} className={link} dir="ltr">
                {c.phone}
              </a>
            </li>
            {c.email && (
            <li>
              <a href={`mailto:${c.email}`} className={link} dir="ltr">
                {c.email}
              </a>
            </li>
            )}
            <li className="text-muted">{p(c.area)}</li>
          </ul>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 font-normal text-muted sm:pe-24">
          <p>
            © {YEAR} {brand}. {t('footer.rights')}
          </p>
          <button type="button" onClick={() => window.scrollTo({ top: 0 })} className="group inline-flex items-center gap-2 font-medium text-ink">
            {t('common.backToTop')}
            <ArrowUp className="size-5 transition duration-300 ease-drop group-hover:-translate-y-1.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
