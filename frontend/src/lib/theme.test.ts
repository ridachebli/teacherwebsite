import { describe, expect, it } from 'vitest'
import { getTheme, setTheme, toggleTheme } from './theme'

describe('theme', () => {
  it('toggles the .dark class on <html> and remembers it', () => {
    setTheme('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    toggleTheme()
    expect(getTheme()).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')

    toggleTheme()
    expect(getTheme()).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
