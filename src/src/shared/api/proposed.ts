/**
 * PROPOSED contracts for endpoints that return 501 in hotel-booking-backend today.
 * They are not agreed with the backend. The in-browser mock (src/mocks) serves
 * them so the guest and staff screens can be built; align these types with the
 * backend's OpenAPI once each use case is implemented, then delete them here.
 */
import type { IsoDate } from '../lib/dates'

export type Role = 'guest' | 'staff'

export interface Session {
  name: string
  role: Role
}

export type BookingStatus = 'Confirmed' | 'Cancelled'

export interface Booking {
  reference: string
  roomTypeId: string
  roomName: string
  checkIn: IsoDate
  checkOut: IsoDate
  guests: number
  nights: number
  total: number
  currency: string
  status: BookingStatus
}

export interface CreateBookingRequest {
  roomTypeId: string
  checkIn: IsoDate
  checkOut: IsoDate
  guests: number
  /** The total the guest reviewed; the backend answers 409 price_changed if it differs. */
  expectedTotal: number
}

/** 409 body for a booking write. */
export interface BookingConflict {
  code: 'sold_out' | 'price_changed'
  title: string
  /** The current total, present for price_changed. */
  total?: number
  currency?: string
}

export interface Arrival {
  reference: string
  guestName: string
  roomTypeId: string
  roomName: string
  guests: number
  checkIn: IsoDate
  checkOut: IsoDate
}

export interface RoomRate {
  roomTypeId: string
  name: string
  nightlyRate: number
  currency: string
}
