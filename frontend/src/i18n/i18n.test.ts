import { describe, expect, it } from 'vitest'
import i18n from './index'
import en from './locales/en.json'
import fr from './locales/fr.json'
import ar from './locales/ar.json'

function keys(obj: unknown, prefix = ''): string[] {
  if (Array.isArray(obj)) return obj.flatMap((v, i) => keys(v, `${prefix}[${i}]`))
  if (obj && typeof obj === 'object')
    return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
  return [prefix]
}

describe('i18n', () => {
  it('starts in Arabic, even in an English browser', () => {
    expect(navigator.language).toMatch(/^en/)
    expect(i18n.language).toBe('ar')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('switches <html> to RTL for Arabic and back to LTR', async () => {
    await i18n.changeLanguage('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.documentElement.lang).toBe('ar')
    expect(localStorage.getItem('site-lang')).toBe('ar')

    await i18n.changeLanguage('fr')
    expect(document.documentElement.dir).toBe('ltr')
    expect(document.documentElement.lang).toBe('fr')
  })

  it('has the same keys in every language', () => {
    const base = keys(en).sort()
    expect(keys(fr).sort()).toEqual(base)
    expect(keys(ar).sort()).toEqual(base)
  })
})
