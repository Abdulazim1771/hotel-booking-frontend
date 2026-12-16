import { http, HttpResponse, type HttpHandler } from 'msw'
import type { Role, Session, SignInRequest } from '../features/account/session'
import type { CreateBookingRequest } from '../features/booking/api'
import type { BookingConflict } from '../shared/api/errors'
import { isIsoDate, nightsBetween, todayIso } from '../shared/lib/dates'
import { db, hasCapacity, mockUsers, sessionFor, type MockBooking } from './db'

/** off: use the Reservations API. all: serve every /api route from this mock, with no backend. */
export type MockMode = 'off' | 'all'

const problem = (status: number, title: string, extra: Record<string, unknown> = {}) =>
  HttpResponse.json({ status, title, ...extra }, { status, headers: { 'Content-Type': 'application/problem+json' } })

const conflict = (body: BookingConflict) =>
  HttpResponse.json({ status: 409, ...body }, { status: 409, headers: { 'Content-Type': 'application/problem+json' } })

const validation = (errors: Record<string, string[]>) =>
  problem(400, 'One or more validation errors occurred.', { errors })

function requireSession(role?: Role): Session | Response {
  const session = db.state.session
  if (!session) return problem(401, 'Sign in to continue.')
  if (role && session.role !== role) return problem(403, 'You do not have access to this resource.')
  return session
}

const publicBooking = ({ guestName: _guestName, owner: _owner, ...booking }: MockBooking) => booking

/** Remembers idempotency keys so a retried booking returns the first result. */
const idempotency = new Map<string, MockBooking>()

/** Mock of the Reservations API, following its API guide. Used in `all` mode and in tests. */
const availabilityHandler = http.get('*/api/availability', ({ request }) => {
  const url = new URL(request.url)
  const checkIn = url.searchParams.get('checkIn') ?? ''
  const checkOut = url.searchParams.get('checkOut') ?? ''
  const guests = Number(url.searchParams.get('guests'))
  if (!isIsoDate(checkIn)) return validation({ checkIn: ['The checkIn field is required.'] })
  if (!isIsoDate(checkOut)) return validation({ checkOut: ['The checkOut field is required.'] })
  if (!Number.isInteger(guests) || guests < 1) return validation({ guests: ['Guests must be at least 1.'] })
  if (checkIn < todayIso()) return validation({ checkIn: ['Check-in cannot be in the past.'] })
  if (checkOut <= checkIn) return validation({ checkOut: ['Checkout must be after check-in.'] })

  const nights = nightsBetween(checkIn, checkOut)
  const rooms = db.state.roomTypes
    .filter((room) => room.maxGuests >= guests)
    .map((room) => ({
      roomTypeId: room.roomTypeId,
      name: room.name,
      maxGuests: room.maxGuests,
      isAvailable: hasCapacity(room, checkIn, checkOut),
      total: room.nightlyRate * nights,
    }))
  return HttpResponse.json({ checkIn, checkOut, guests, nights, currency: db.state.currency, rooms })
})

export function createHandlers(): HttpHandler[] {
  return [
    availabilityHandler,

    http.get('*/api/auth/session', () => {
      const session = db.state.session
      return session ? HttpResponse.json(session) : problem(401, 'Not signed in.')
    }),

    http.post('*/api/auth/sign-in', async ({ request }) => {
      const { email, password } = (await request.json()) as SignInRequest
      const user = mockUsers.find((item) => item.email === email?.trim().toLowerCase() && item.password === password)
      if (!user) return problem(401, 'The email or password is incorrect.')
      const session = sessionFor(user.email)
      db.state.session = session
      db.save()
      return HttpResponse.json(session)
    }),

    http.post('*/api/auth/sign-out', () => {
      db.state.session = null
      db.save()
      return new HttpResponse(null, { status: 204 })
    }),

    http.get('*/api/bookings', () => {
      const session = requireSession('guest')
      if (session instanceof Response) return session
      return HttpResponse.json(db.state.bookings.filter((booking) => booking.owner === session.email).map(publicBooking))
    }),

    http.get('*/api/bookings/:reference', ({ params }) => {
      const session = requireSession('guest')
      if (session instanceof Response) return session
      const booking = db.state.bookings.find((item) => item.reference === params.reference && item.owner === session.email)
      return booking ? HttpResponse.json(publicBooking(booking)) : problem(404, 'Booking not found.')
    }),

    http.post('*/api/bookings', async ({ request }) => {
      const session = requireSession('guest')
      if (session instanceof Response) return session
      const key = request.headers.get('Idempotency-Key')
      if (!key) return validation({ 'Idempotency-Key': ['An Idempotency-Key header is required.'] })
      const previous = idempotency.get(key)
      if (previous) return HttpResponse.json(publicBooking(previous), { status: 201 })

      const body = (await request.json()) as CreateBookingRequest
      const roomType = db.state.roomTypes.find((room) => room.roomTypeId === body.roomTypeId)
      if (!roomType) return validation({ roomTypeId: ['Unknown room type.'] })
      if (!isIsoDate(body.checkIn) || !isIsoDate(body.checkOut) || body.checkOut <= body.checkIn) {
        return validation({ checkOut: ['Checkout must be after check-in.'] })
      }
      if (body.guests > roomType.maxGuests) return validation({ guests: [`${roomType.name} sleeps up to ${roomType.maxGuests}.`] })

      const nights = nightsBetween(body.checkIn, body.checkOut)
      if (!hasCapacity(roomType, body.checkIn, body.checkOut)) {
          return conflict({ code: 'sold_out', title: `${roomType.name} is sold out for these dates.` })
      }
      const total = roomType.nightlyRate * nights
      if (total !== body.expectedTotal) {
        return conflict({ code: 'price_changed', title: 'The price has changed.', total, currency: db.state.currency })
      }

      const booking: MockBooking = {
        reference: `HB-${db.state.nextReference}`,
        roomTypeId: roomType.roomTypeId,
        roomName: roomType.name,
        checkIn: body.checkIn,
        checkOut: body.checkOut,
        guests: body.guests,
        nights,
        total,
        currency: db.state.currency,
        status: 'Confirmed',
        guestName: session.name,
        owner: session.email,
      }
      db.state.nextReference += 1
      db.state.bookings.push(booking)
      idempotency.set(key, booking)
      db.save()
      return HttpResponse.json(publicBooking(booking), { status: 201 })
    }),

    http.post('*/api/bookings/:reference/cancel', ({ params }) => {
      const session = requireSession('guest')
      if (session instanceof Response) return session
      const booking = db.state.bookings.find((item) => item.reference === params.reference && item.owner === session.email)
      if (!booking) return problem(404, 'Booking not found.')
      if (booking.status === 'Cancelled') return HttpResponse.json(publicBooking(booking))
      if (booking.checkIn <= todayIso()) {
        return conflict({ code: 'cancellation_closed', title: 'Bookings can be cancelled until the day before check-in.' })
      }
      booking.status = 'Cancelled'
      db.save()
      return HttpResponse.json(publicBooking(booking))
    }),

    http.get('*/api/staff/arrivals', ({ request }) => {
      const session = requireSession('staff')
      if (session instanceof Response) return session
      const date = new URL(request.url).searchParams.get('date')
      if (!isIsoDate(date)) return validation({ date: ['Choose an arrival date.'] })
      return HttpResponse.json(db.state.bookings
        .filter((booking) => booking.status === 'Confirmed' && booking.checkIn === date)
        .map((booking) => ({
          reference: booking.reference,
          guestName: booking.guestName,
          roomTypeId: booking.roomTypeId,
          roomName: booking.roomName,
          guests: booking.guests,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
        })))
    }),

    http.get('*/api/staff/rates', () => {
      const session = requireSession('staff')
      if (session instanceof Response) return session
      return HttpResponse.json(db.state.roomTypes.map((room) => ({
        roomTypeId: room.roomTypeId, name: room.name, nightlyRate: room.nightlyRate, currency: db.state.currency,
      })))
    }),

    http.put('*/api/staff/rates/:roomTypeId', async ({ params, request }) => {
      const session = requireSession('staff')
      if (session instanceof Response) return session
      const roomType = db.state.roomTypes.find((room) => room.roomTypeId === params.roomTypeId)
      if (!roomType) return problem(404, 'Room type not found.')
      const { nightlyRate } = (await request.json()) as { nightlyRate: number }
      if (!(nightlyRate > 0) || Math.round(nightlyRate * 100) !== nightlyRate * 100) {
        return validation({ nightlyRate: ['Enter an amount above 0 with at most two decimal places.'] })
      }
      roomType.nightlyRate = nightlyRate
      db.save()
      return HttpResponse.json({ roomTypeId: roomType.roomTypeId, name: roomType.name, nightlyRate, currency: db.state.currency })
    }),
  ]
}

export function resetMockIdempotency() {
  idempotency.clear()
}
