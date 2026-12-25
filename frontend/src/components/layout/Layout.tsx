import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLocalized } from '../../lib/useLocalized'
import { Footer } from './Footer'
import { Header } from './Header'
import { WhatsAppFab } from './WhatsAppFab'

/** On page change the board opens from where you clicked. */
function RouteWipe({ pathname }: { pathname: string }) {
  const [first] = useState(pathname)
  const [moved, setMoved] = useState(false)
  if (!moved && pathname !== first) setMoved(true) // no wipe on the first load

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--cx', `${e.clientX}px`)
      document.documentElement.style.setProperty('--cy', `${e.clientY}px`)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  if (!moved) return null
  return <div key={pathname} aria-hidden="true" className="route-wipe" />
}

export function Layout() {
  const { t } = useLocalized()
  const { pathname, hash } = useLocation()
  // the tutor's desk is a tool, not a brochure
  const desk = pathname.startsWith('/admin')

  // Scroll to top on page change (or to the #anchor if present)
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])

  return (
    <div className="relative flex min-h-svh flex-col">
      <a href="#main" className="sr-only z-[70] rounded-lg bg-ink px-5 py-3 font-medium text-bg focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t('nav.skip')}
      </a>
      <Header />
      <main id="main" className="flex-1 outline-none" tabIndex={-1}>
        <Outlet />
      </main>
      {!desk && <Footer />}
      {!desk && <WhatsAppFab />}
      <RouteWipe pathname={pathname} />
    </div>
  )
}
