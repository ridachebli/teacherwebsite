import { describe, expect, it } from 'vitest'
import { pick } from './localized'

describe('pick', () => {
  it('returns the requested language', () => {
    expect(pick({ en: 'Hi', fr: 'Salut', ar: 'مرحبا' }, 'fr')).toBe('Salut')
  })
  it('falls back to English, then to any language', () => {
    expect(pick({ en: 'Hi' }, 'ar')).toBe('Hi')
    expect(pick({ fr: 'Salut' }, 'ar')).toBe('Salut')
  })
  it('handles missing values', () => {
    expect(pick(undefined, 'en')).toBeUndefined()
  })
})
