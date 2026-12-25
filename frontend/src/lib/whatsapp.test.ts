import { describe, expect, it } from 'vitest'
import { buildWhatsAppLink } from './whatsapp'

describe('buildWhatsAppLink', () => {
  it('keeps only digits of the phone number', () => {
    expect(buildWhatsAppLink('+961 70-123 456')).toBe('https://wa.me/96170123456')
  })

  it('URL-encodes the message, including Arabic and new lines', () => {
    const url = buildWhatsAppLink('96100000000', 'مرحباً & hi?\nok')
    expect(url.startsWith('https://wa.me/96100000000?text=')).toBe(true)
    expect(decodeURIComponent(url.split('?text=')[1])).toBe('مرحباً & hi?\nok')
    expect(url).not.toContain(' ')
    expect(url).not.toContain('&hi')
  })
})
