import { describe, expect, it } from 'vitest'
import { addDays, formatDate, isIsoDate, nightsBetween } from './dates'
import { formatMoney, guestsLabel, nightsLabel } from './format'

describe('dates', () => {
  it('validates calendar dates', () => {
    expect(isIsoDate('2026-02-28')).toBe(true)
    expect(isIsoDate('2026-02-30')).toBe(false)
    expect(isIsoDate('2026-2-3')).toBe(false)
  })
  it('adds days across months and counts nights', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(nightsBetween('2026-12-17', '2026-12-19')).toBe(2)
  })
  it('formats without shifting the day', () => {
    expect(formatDate('2026-12-17')).toBe('Dec 17')
  })
})

describe('format', () => {
  it('formats money in the given currency', () => {
    expect(formatMoney(490, 'USD')).toBe('$490')
    expect(formatMoney(490, 'EUR')).toBe('€490')
  })
  it('pluralises labels', () => {
    expect(guestsLabel(1)).toBe('1 guest')
    expect(nightsLabel(2)).toBe('2 nights')
  })
})
