/**
 * In-memory demo data for the mock API, ported from design/prototype/preview.js.
 * Kept in sessionStorage in the browser so a reload keeps the demo state for the tab.
 */
import { addDays, nightsBetween, todayIso, type IsoDate } from '../shared/lib/dates'
import type { Booking, Role, Session } from '../shared/api/proposed'

export interface MockRoomType {
  roomTypeId: string
  name: string
  maxGuests: number
  /** Rooms of this type that can be sold each night. */
  capacity: number
  nightlyRate: number
}

export interface MockBooking extends Booking {
  guestName: string
  owner: Role | 'other'
}

export interface MockState {
  currency: string
  roomTypes: MockRoomType[]
  bookings: MockBooking[]
  session: Session | null
  nextReference: number
}

const STORAGE_KEY = 'hotel-booking-mock-db'

export function seedState(today: IsoDate = todayIso()): MockState {
  const roomTypes: MockRoomType[] = [
    { roomTypeId: 'standard', name: 'Standard', maxGuests: 2, capacity: 4, nightlyRate: 125 },
    { roomTypeId: 'deluxe', name: 'Deluxe', maxGuests: 3, capacity: 2, nightlyRate: 165 },
    { roomTypeId: 'suite', name: 'Suite', maxGuests: 4, capacity: 1, nightlyRate: 245 },
  ]
  const checkIn = addDays(today, 7)
  const checkOut = addDays(today, 9)
  const seed = (reference: string, roomType: MockRoomType, guestName: string): MockBooking => ({
    reference,
    roomTypeId: roomType.roomTypeId,
    roomName: roomType.name,
    checkIn,
    checkOut,
    guests: 2,
    nights: 2,
    total: roomType.nightlyRate * 2,
    currency: 'USD',
    status: 'Confirmed',
    guestName,
    owner: 'other',
  })
  return {
    currency: 'USD',
    roomTypes,
    bookings: [seed('HB-1001', roomTypes[0]!, 'Alex Rivera'), seed('HB-1002', roomTypes[1]!, 'Sam Chen')],
    session: null,
    nextReference: 1003,
  }
}

let state: MockState = load()

function load(): MockState {
  if (typeof sessionStorage !== 'undefined') {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        return JSON.parse(saved) as MockState
      } catch {
        sessionStorage.removeItem(STORAGE_KEY)
      }
    }
  }
  return seedState()
}

export const db = {
  get state() {
    return state
  },
  save() {
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  },
  reset(next: MockState = seedState()) {
    state = next
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(STORAGE_KEY)
  },
}

/** True when every night of the stay still has a room of this type to sell. */
export function hasCapacity(roomType: MockRoomType, checkIn: IsoDate, checkOut: IsoDate): boolean {
  const nights = nightsBetween(checkIn, checkOut)
  for (let night = 0; night < nights; night += 1) {
    const date = addDays(checkIn, night)
    const reserved = state.bookings.filter((booking) =>
      booking.roomTypeId === roomType.roomTypeId && booking.status === 'Confirmed' &&
      booking.checkIn <= date && date < booking.checkOut).length
    if (reserved >= roomType.capacity) return false
  }
  return true
}
