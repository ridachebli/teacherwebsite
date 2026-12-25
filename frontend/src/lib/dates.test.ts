import { describe, expect, it } from 'vitest'
import { addDays, mondayOf, toMinutes, toTime } from './dates'

describe('dates', () => {
  it('finds the Monday of any day, across months and years', () => {
    expect(mondayOf('2027-01-01')).toBe('2026-12-28')
    expect(mondayOf('2026-12-28')).toBe('2026-12-28')
    expect(mondayOf('2027-01-03')).toBe('2026-12-28')
  })
  it('steps over month ends and clock changes', () => {
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
  })
  it('converts times', () => {
    expect(toMinutes('16:30')).toBe(990)
    expect(toTime(990)).toBe('16:30')
  })
})
