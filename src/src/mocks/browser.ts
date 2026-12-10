import { setupWorker } from 'msw/browser'
import { createHandlers, type MockMode } from './handlers'

/** Starts the in-browser mock for development. Unmatched requests go to the real backend. */
export async function startMocks(mode: MockMode) {
  if (mode === 'off') return
  const worker = setupWorker(...createHandlers({ mockAvailability: mode === 'all', checkPrices: mode === 'all' }))
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
  console.info(`[mocks] Mock API on (${mode}). Set VITE_API_MOCKS=off to use only the real backend.`)
}
