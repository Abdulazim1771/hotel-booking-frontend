import { defineConfig, devices } from '@playwright/test'

const port = 5174
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH
/** Set E2E_LIVE=1 to run live.spec.ts against a running, seeded Reservations API instead of the mock. */
const live = Boolean(process.env.E2E_LIVE)

/** Browser tests run against the dev server, with every /api route mocked unless E2E_LIVE is set. */
export default defineConfig({
  testDir: './e2e',
  testMatch: live ? 'live.spec.ts' : 'booking.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'off',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx vite --port ${port} --strictPort`,
    env: { VITE_API_MOCKS: live ? 'off' : 'all' },
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
})
