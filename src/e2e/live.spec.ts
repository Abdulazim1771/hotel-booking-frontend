import { expect, test, type Page } from '@playwright/test'

/**
 * Journeys against the Reservations API with its development seed (see the backend's local-stack runbook).
 * Run with E2E_LIVE=1 while the backend listens on RESERVATIONS_API_URL (default http://127.0.0.1:5080).
 */
async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

function isoDate(daysFromToday: number) {
  const date = new Date()
  date.setDate(date.getDate() + daysFromToday)
  return date.toLocaleDateString('en-CA')
}

test.describe.configure({ mode: 'serial' })

test('guest signs in, books a room and cancels it', async ({ page }) => {
  await page.goto(`/rooms?checkIn=${isoDate(20)}&checkOut=${isoDate(22)}&guests=2`)
  await page.getByRole('link', { name: /Select room.*Standard/ }).click()
  await signIn(page, 'guest@example.com', 'guest-password')

  await expect(page.getByRole('heading', { level: 1, name: 'Standard' })).toBeVisible()
  await page.getByRole('button', { name: /confirm booking/i }).click()
  const reference = (await page.getByText(/^HB-\d+$/).textContent())!

  await page.getByRole('link', { name: /view my bookings/i }).click()
  const card = page.locator('article', { has: page.getByRole('heading', { name: new RegExp(reference) }) })
  await card.getByRole('button', { name: 'Cancel booking' }).click()
  await page.getByRole('button', { name: 'Yes, cancel booking' }).click()
  await expect(card.getByText('Cancelled')).toBeVisible()
})

test('a wrong password keeps the visitor signed out', async ({ page }) => {
  await page.goto('/sign-in')
  await signIn(page, 'guest@example.com', 'not-the-password')
  await expect(page.getByRole('alert')).toHaveText(/email or password is incorrect/i)
})

test('staff see seeded arrivals and a guest cannot', async ({ page }) => {
  await page.goto(`/staff/arrivals?date=${isoDate(7)}`)
  await signIn(page, 'staff@example.com', 'staff-password')
  await expect(page.getByRole('cell', { name: 'Sam Chen' }).first()).toBeVisible()

  await page.getByRole('button', { name: /sign out/i }).click()
  await page.goto('/sign-in?as=guest&next=/staff/rates')
  await signIn(page, 'guest@example.com', 'guest-password')
  await expect(page.getByText('You do not have access to this page')).toBeVisible()
})
