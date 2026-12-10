import { setupServer } from 'msw/node'
import { createHandlers } from '../mocks/handlers'

/** Tests run against the full mock API. */
export const server = setupServer(...createHandlers())
