import { describe, expect, it } from 'vitest'
import { parseSearch, staySchema } from './search'

const today = '2026-12-10'

describe('stay search rules', () => {
  it('accepts a valid search from the URL', () => {
    const params = new URLSearchParams({ checkIn: '2026-12-17', checkOut: '2026-12-19', guests: '2' })
    expect(parseSearch(params, today)).toEqual({ checkIn: '2026-12-17', checkOut: '2026-12-19', guests: 2 })
  })

  it.each([
    [{ checkIn: '2026-12-09', checkOut: '2026-12-12', guests: 2 }, 'Choose a check-in date within the booking window.'],
    [{ checkIn: '2026-12-17', checkOut: '2026-12-17', guests: 2 }, 'Choose a checkout date after check-in.'],
    [{ checkIn: '2026-12-17', checkOut: '2027-12-17', guests: 2 }, 'Choose a checkout date within the booking window.'],
    [{ checkIn: 'not-a-date', checkOut: '2026-12-19', guests: 2 }, 'Choose a check-in date within the booking window.'],
  ])('rejects %o', (input, message) => {
    const result = staySchema(today).safeParse(input)
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(message)
  })

  it('rejects guest counts outside 1 to 4', () => {
    expect(staySchema(today).safeParse({ checkIn: '2026-12-17', checkOut: '2026-12-19', guests: 5 }).success).toBe(false)
    expect(parseSearch(new URLSearchParams({ checkIn: '2026-12-17', checkOut: '2026-12-19', guests: '0' }), today)).toBeNull()
  })
})
