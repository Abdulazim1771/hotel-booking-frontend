import { describe, expect, it } from 'vitest'
import { safeNext } from './next'

describe('safeNext', () => {
  it('keeps same-site paths and rejects others', () => {
    expect(safeNext('/book/review?room=suite', '/')).toBe('/book/review?room=suite')
    expect(safeNext('//evil.example', '/')).toBe('/')
    expect(safeNext('https://evil.example', '/')).toBe('/')
    expect(safeNext(null, '/my-bookings')).toBe('/my-bookings')
  })
})
