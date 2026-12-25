import { CalendarDays, Menu, UserRound, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/context'
import { NAV } from '../../lib/nav'
import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { WhatsAppIcon } from './WhatsAppIcon'

export function Header() {
  const { t } = useLocalized()
  const { defaultLink } = useWhatsApp()
  const { user } = useAuth()
  // Remember which page the menu was opened on, so it closes itself on navigation
  const [openOn, setOpenOn] = useState<string | null>(null)
  const { pathname } = useLocation()
  const open = openOn === pathname

  const account = user
    ? { to: user.is_admin ? '/admin' : '/account', label: user.is_admin ? t('account.desk') : t('account.mine'), Icon: user.is_admin ? CalendarDays : UserRound }
    : { to: '/login', label: t('auth.login'), Icon: UserRound }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg">
      <div className="wrap relative z-10 flex h-16 items-center justify-between gap-3 bg-bg">
        <Logo />

        <nav aria-label={t('nav.main')} className="hidden min-[1120px]:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => `relative block px-3 py-2 text-[0.95rem] whitespace-nowrap transition-colors hover:text-ink ${isActive ? 'text-ink' : 'text-muted'}`}>
                  {({ isActive }) => (
                    <>
                      {t(n.key)}
                      {isActive && <motion.span layoutId="nav-line" className="absolute inset-x-3 -bottom-[0.8rem] h-0.5 bg-pop-butter" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link to={account.to} aria-label={account.label} title={account.label} className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-surface-2">
            <account.Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">{account.label}</span>
          </Link>
          {/* the tutor does not need to message herself */}
          {!user?.is_admin && (
            <a href={defaultLink} target="_blank" rel="noopener noreferrer" className="key ms-1 hidden h-10 border-transparent bg-ink px-4 text-sm whitespace-nowrap text-bg md:inline-flex">
              <WhatsAppIcon className="size-4" />
              {t('common.bookShort')}
            </a>
          )}
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg transition-colors hover:bg-surface-2 min-[1120px]:hidden"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('nav.close') : t('nav.menu')}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label={t('nav.main')}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="on-board fixed inset-x-0 top-16 bottom-0 flex flex-col overflow-y-auto px-5 pt-6 pb-8 min-[1120px]:hidden"
          >
            <ul className="flex-1 divide-y divide-line">
              {[...NAV.map((n) => ({ to: n.to as string, label: t(n.key) })), account].map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => `block py-3.5 font-display text-2xl ${isActive ? 'text-pop-butter' : ''}`}>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <a href={defaultLink} target="_blank" rel="noopener noreferrer" className="key mt-8 border-transparent bg-ink py-3.5 text-lg text-bg">
              <WhatsAppIcon className="size-5" />
              {t('common.book')}
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
