import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { addDays, todayIso } from '../shared/lib/dates'
import { db, sessionFor } from '../mocks/db'
import { renderApp } from './render'

async function signIn(user: ReturnType<typeof renderApp>['user'], email: string, password: string) {
  await user.type(await screen.findByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

const checkIn = addDays(todayIso(), 7)
const checkOut = addDays(todayIso(), 9)
const search = `checkIn=${checkIn}&checkOut=${checkOut}&guests=2`

describe('guest booking journey', () => {
  it('searches, signs in with the selection kept, books and cancels', async () => {
    const { user, router } = renderApp('/')

    await user.click(await screen.findByRole('button', { name: /check availability/i }))
    expect(await screen.findByText(/3 available/)).toBeInTheDocument()
    expect(router.state.location.search).toContain(`checkIn=${checkIn}`)

    await user.click(screen.getByRole('link', { name: /Select room.*Suite/ }))
    expect(await screen.findByText(/your room and dates are saved/i)).toBeInTheDocument()
    await signIn(user, 'guest@example.com', 'guest-password')

    expect(await screen.findByRole('heading', { level: 1, name: 'Suite' })).toBeInTheDocument()
    expect(screen.getByText('$490')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(await screen.findByText('HB-1003')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /view my bookings/i }))

    const card = (await screen.findByRole('heading', { name: /Suite · HB-1003/ })).closest('article')!
    await user.click(within(card).getByRole('button', { name: 'Cancel booking' }))
    await user.click(await screen.findByRole('button', { name: 'Yes, cancel booking' }))
    expect(await within(card).findByText('Cancelled')).toBeInTheDocument()
  })

  it('shows a sold-out room as unavailable', async () => {
    db.state.bookings.push({ ...db.state.bookings[0]!, reference: 'HB-2000', roomTypeId: 'suite', roomName: 'Suite' })
    renderApp(`/rooms?${search}`)
    expect(await screen.findByRole('button', { name: /Sold out.*Suite/ })).toBeDisabled()
    expect(screen.getByText(/2 available/)).toBeInTheDocument()
  })

  it('asks to confirm again when the price changes during checkout', async () => {
    db.state.session = sessionFor('guest@example.com')
    const { user } = renderApp(`/book/review?room=deluxe&${search}`)
    expect(await screen.findByText('$330')).toBeInTheDocument()

    db.state.roomTypes.find((room) => room.roomTypeId === 'deluxe')!.nightlyRate = 180
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))

    expect(await screen.findByText(/the price has changed/i)).toBeInTheDocument()
    expect(screen.getByText('$360')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /confirm at new price/i }))
    expect(await screen.findByText('HB-1003')).toBeInTheDocument()
  })

  it('returns the guest to room choices when the room sells out at checkout', async () => {
    db.state.session = sessionFor('guest@example.com')
    const { user } = renderApp(`/book/review?room=suite&${search}`)
    await screen.findByText('$490')
    db.state.bookings.push({ ...db.state.bookings[0]!, reference: 'HB-2000', roomTypeId: 'suite', roomName: 'Suite' })
    await user.click(screen.getByRole('button', { name: /confirm booking/i }))
    expect(await screen.findByRole('heading', { name: 'That room is sold out' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to rooms/i })).toHaveAttribute('href', `/rooms?${search}`)
  })

  it('keeps the guest on sign-in after a wrong password', async () => {
    const { user, router } = renderApp('/sign-in?next=/my-bookings')
    await signIn(user, 'guest@example.com', 'wrong')
    expect(await screen.findByRole('alert')).toHaveTextContent('The email or password is incorrect.')
    expect(router.state.location.pathname).toBe('/sign-in')
  })

  it('explains when a booking can no longer be cancelled', async () => {
    db.state.session = sessionFor('guest@example.com')
    db.state.bookings.push({ ...db.state.bookings[0]!, reference: 'HB-2001', owner: 'guest@example.com', checkIn: todayIso(), checkOut: addDays(todayIso(), 1) })
    db.state.bookings.push({ ...db.state.bookings[0]!, reference: 'HB-2002', owner: 'guest@example.com', checkIn: addDays(todayIso(), 3), checkOut: addDays(todayIso(), 4) })
    const { user } = renderApp('/my-bookings')
    const card = (await screen.findByRole('heading', { name: /HB-2002/ })).closest('article')!
    db.state.bookings.find((booking) => booking.reference === 'HB-2002')!.checkIn = todayIso()
    await user.click(within(card).getByRole('button', { name: 'Cancel booking' }))
    await user.click(await screen.findByRole('button', { name: 'Yes, cancel booking' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('can no longer be cancelled online')
  })

  it('shows a field message for invalid dates', async () => {
    const { user } = renderApp('/rooms')
    const checkOutField = await screen.findByLabelText('Check-out')
    await user.clear(checkOutField)
    await user.type(checkOutField, checkIn)
    await user.click(screen.getByRole('button', { name: /check availability/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a checkout date after check-in.')
  })
})

describe('staff area', () => {
  it('sends signed-out visitors to staff sign-in, then shows arrivals', async () => {
    const { user } = renderApp(`/staff/arrivals?date=${checkIn}`)
    await signIn(user, 'staff@example.com', 'staff-password')
    expect(await screen.findByRole('cell', { name: 'Alex Rivera' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Sam Chen' })).toBeInTheDocument()
  })

  it('does not show staff screens to a guest', async () => {
    db.state.session = sessionFor('guest@example.com')
    renderApp('/staff/rates')
    expect(await screen.findByText('You do not have access to this page')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Nightly rates' })).not.toBeInTheDocument()
  })

  it('saves rates and validates them', async () => {
    db.state.session = sessionFor('staff@example.com')
    const { user } = renderApp('/staff/rates')
    const standard = await screen.findByRole('spinbutton', { name: /standard/i })
    await user.clear(standard)
    await user.click(screen.getByRole('button', { name: /save rates/i }))
    expect(await screen.findByText(/enter a whole amount/i)).toBeInTheDocument()

    await user.type(standard, '140')
    await user.click(screen.getByRole('button', { name: /save rates/i }))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Rates saved.'))
    expect(db.state.roomTypes[0]!.nightlyRate).toBe(140)
  })
})
