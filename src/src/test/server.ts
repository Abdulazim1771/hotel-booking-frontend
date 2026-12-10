import { setupServer } from 'msw/node'
import { createHandlers } from '../mocks/handlers'

/** Tests run against the full mock API, availability included, with price checks on. */
export const server = setupServer(...createHandlers({ mockAvailability: true, checkPrices: true }))
