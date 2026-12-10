import { z } from 'zod'
import { BOOKING_WINDOW_DAYS, MAX_GUESTS } from '../../shared/lib/config'
import { addDays, isIsoDate, nightsBetween, todayIso, type IsoDate } from '../../shared/lib/dates'

export interface StaySearch {
  checkIn: IsoDate
  checkOut: IsoDate
  guests: number
}

export const searchLimits = (today: IsoDate = todayIso()) => ({
  checkInMin: today,
  checkInMax: addDays(today, BOOKING_WINDOW_DAYS - 1),
  checkOutMax: addDays(today, BOOKING_WINDOW_DAYS),
})

/** Same rules and messages as the prototype; the backend re-checks them. */
export function staySchema(today: IsoDate = todayIso()) {
  const limits = searchLimits(today)
  return z
    .object({
      checkIn: z.string(),
      checkOut: z.string(),
      guests: z.coerce.number().int().min(1).max(MAX_GUESTS),
    })
    .superRefine((value, ctx) => {
      if (!isIsoDate(value.checkIn) || value.checkIn < limits.checkInMin || value.checkIn > limits.checkInMax) {
        ctx.addIssue({ code: 'custom', path: ['checkIn'], message: 'Choose a check-in date within the booking window.' })
        return
      }
      if (!isIsoDate(value.checkOut) || value.checkOut > limits.checkOutMax) {
        ctx.addIssue({ code: 'custom', path: ['checkOut'], message: 'Choose a checkout date within the booking window.' })
        return
      }
      if (value.checkOut <= value.checkIn) {
        ctx.addIssue({ code: 'custom', path: ['checkOut'], message: 'Choose a checkout date after check-in.' })
      }
    })
}

export type StayFormValues = z.input<ReturnType<typeof staySchema>>

/** Reads a valid search from the URL, or null when it is missing or invalid. */
export function parseSearch(params: URLSearchParams, today?: IsoDate): StaySearch | null {
  const result = staySchema(today).safeParse({
    checkIn: params.get('checkIn') ?? '',
    checkOut: params.get('checkOut') ?? '',
    guests: params.get('guests') ?? '',
  })
  return result.success ? result.data : null
}

export function searchToParams(search: StaySearch): URLSearchParams {
  return new URLSearchParams({ checkIn: search.checkIn, checkOut: search.checkOut, guests: String(search.guests) })
}

export function defaultSearch(today: IsoDate = todayIso()): StaySearch {
  return { checkIn: addDays(today, 7), checkOut: addDays(today, 9), guests: 2 }
}

export const nightsOf = (search: StaySearch) => nightsBetween(search.checkIn, search.checkOut)
