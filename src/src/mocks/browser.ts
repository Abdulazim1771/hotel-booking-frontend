import { setupWorker } from 'msw/browser'
import { createHandlers, type MockMode } from './handlers'

/** Starts the in-browser mock API for running without the backend. */
export async function startMocks(mode: MockMode) {
  if (mode === 'off') return
  const worker = setupWorker(...createHandlers())
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
  console.info('[mocks] Mock API on. Unset VITE_API_MOCKS to use the Reservations API.')
}
