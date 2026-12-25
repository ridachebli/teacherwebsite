import { Check, Languages } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGS } from '../../lib/langs'

/** Round button (like the theme toggle) that opens a small language menu. */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = LANGS.find((l) => l.code === i18n.resolvedLanguage) ?? LANGS[0]

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-surface-2"
        aria-label={t('lang.label')}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t('lang.label')}
      >
        <Languages className="size-4 max-[420px]:hidden" aria-hidden="true" />
        <span>{current.short}</span>
      </button>

      {open && (
        <ul
          role="menu"
          className="figure-in absolute end-0 top-12 z-50 w-44 rounded-lg shadow-lg shadow-black/10 border border-line bg-surface p-1.5"
        >
          {LANGS.map((l) => (
            <li key={l.code} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l.code === current.code}
                lang={l.code}
                dir={l.dir}
                onClick={() => {
                  void i18n.changeLanguage(l.code)
                  setOpen(false)
                }}
                className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-start transition hover:bg-surface-2"
              >
                <span>{l.name}</span>
                {l.code === current.code && <Check className="size-4 text-lavender-ink" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
