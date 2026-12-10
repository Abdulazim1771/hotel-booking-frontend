const DAY = 86_400_000

/** A calendar date as yyyy-MM-dd, the format the backend expects. */
export type IsoDate = string

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDate(value: unknown): value is IsoDate {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false
  const parsed = Date.parse(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed) && toIsoDate(parsed) === value
}

/** Today's calendar date in the browser. The hotel time zone is the backend's rule. */
export function todayIso(now: Date = new Date()): IsoDate {
  return toIsoDate(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
}

export function toIsoDate(utcMillis: number): IsoDate {
  return new Date(utcMillis).toISOString().slice(0, 10)
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(Date.parse(`${date}T00:00:00Z`) + days * DAY)
}

export function nightsBetween(checkIn: IsoDate, checkOut: IsoDate): number {
  return Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / DAY)
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const longDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})

export function formatDate(date: IsoDate): string {
  return shortDate.format(new Date(`${date}T00:00:00Z`))
}

export function formatLongDate(date: IsoDate): string {
  return longDate.format(new Date(`${date}T00:00:00Z`))
}
