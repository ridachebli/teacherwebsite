import { describe, expect, it } from 'vitest'
import { fallbackContent, mergeContent } from './load'

describe('mergeContent', () => {
  it('keeps the fallback when the API returns garbage', () => {
    expect(mergeContent(fallbackContent, null)).toBe(fallbackContent)
    expect(mergeContent(fallbackContent, 'oops')).toBe(fallbackContent)
  })

  it('uses API data and fills gaps from the fallback', () => {
    const merged = mergeContent(fallbackContent, {
      settings: { tutor_name: 'Dr. Test' },
      subjects: [],
      faqs: [{ slug: 'x', question: { en: 'Q?' }, answer: { en: 'A.' } }],
    })
    expect(merged.settings.tutor_name).toBe('Dr. Test')
    expect(merged.settings.contact).toEqual(fallbackContent.settings.contact)
    expect(merged.subjects).toBe(fallbackContent.subjects) // empty array -> fallback
    expect(merged.faqs).toHaveLength(1)
  })

  it('bundled fallback has every section', () => {
    expect(fallbackContent.subjects.length).toBeGreaterThan(0)
    expect(fallbackContent.pricing.length).toBeGreaterThan(0)
    expect(fallbackContent.faqs.length).toBeGreaterThan(0)
  })
})
