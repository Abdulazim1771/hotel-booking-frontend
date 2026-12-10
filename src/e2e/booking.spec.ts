import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('guest books a room and cancels it', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /check availability/i }).click()
  await expect(page.getByText(/3 available/)).toBeVisible()

  await page.getByRole('link', { name: /Select room.*Deluxe/ }).click()
  await expect(page.getByText(/your room and dates are saved/i)).toBeVisible()
  await signIn(page, 'guest@example.com', 'guest-password')

  await expect(page.getByRole('heading', { level: 1, name: 'Deluxe' })).toBeVisible()
  await page.getByRole('button', { name: /confirm booking/i }).click()
  await expect(page.getByText('HB-1003')).toBeVisible()

  await page.getByRole('link', { name: /view my bookings/i }).click()
  await page.getByRole('button', { name: 'Cancel booking' }).click()
  await page.getByRole('button', { name: 'Yes, cancel booking' }).click()
  await expect(page.getByText('Cancelled')).toBeVisible()
})

test('a guest cannot open the staff area', async ({ page }) => {
  await page.goto('/sign-in?as=guest&next=/staff/rates')
  await signIn(page, 'guest@example.com', 'guest-password')
  await expect(page.getByText('You do not have access to this page')).toBeVisible()
})

for (const path of ['/', '/rooms', '/rooms/suite', '/sign-in']) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('main h1')).toBeVisible()
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
  })
}
