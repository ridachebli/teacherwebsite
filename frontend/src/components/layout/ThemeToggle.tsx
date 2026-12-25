import { Moon, Sun } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useTheme } from '../../lib/theme'

/** Switches theme; the new colours spread out from the button. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const { t } = useTranslation()
  const reduce = useReducedMotion()
  const label = theme === 'dark' ? t('theme.toLight') : t('theme.toDark')

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (reduce || !document.startViewTransition) return toggle()
    const r = e.currentTarget.getBoundingClientRect()
    const root = document.documentElement.style
    root.setProperty('--tx', `${r.left + r.width / 2}px`)
    root.setProperty('--ty', `${r.top + r.height / 2}px`)
    document.startViewTransition(() => flushSync(toggle))
  }

  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="relative grid size-10 place-items-center overflow-hidden rounded-lg transition-colors hover:bg-surface-2">
      <Sun className={`absolute size-5 transition duration-500 ease-drop ${theme === 'dark' ? '' : 'translate-y-8 rotate-90'}`} aria-hidden="true" />
      <Moon className={`absolute size-5 transition duration-500 ease-drop ${theme === 'dark' ? '-translate-y-8 -rotate-90' : ''}`} aria-hidden="true" />
    </button>
  )
}
