import { defineConfig, devices } from '@playwright/test'

const port = 5174
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH

/** Browser tests run against the dev server with every /api route mocked. */
export default defineConfig({
  testDir: './e2e',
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
    env: { VITE_API_MOCKS: 'all' },
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
})
