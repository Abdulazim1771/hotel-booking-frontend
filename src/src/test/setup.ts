import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { db } from '../mocks/db'
import { resetMockIdempotency } from '../mocks/handlers'
import { server } from './server'

window.scrollTo = () => {}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  db.reset()
  resetMockIdempotency()
  sessionStorage.clear()
})
afterAll(() => server.close())
