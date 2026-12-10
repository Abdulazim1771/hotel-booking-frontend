import { rooms as catalogue } from '../../content/rooms'
import { hotel } from '../../content/hotel'
import { formatDate } from '../../shared/lib/dates'
import { guestsLabel, plural } from '../../shared/lib/format'
import type { useAvailability } from '../availability/api'
import type { StaySearch } from '../availability/search'

/** Summary line for the rooms heading. */
export function resultsSummary(search: StaySearch | null, query: ReturnType<typeof useAvailability>): string {
  if (!search) return `${plural(catalogue.length, 'room category', 'room categories')}. ${hotel.policies}`
  if (query.isPending) return 'Checking availability…'
  if (query.isError || !query.data) return 'Availability could not be loaded.'
  const available = query.data.rooms.filter((room) => room.isAvailable).length
  return `${available} available · ${formatDate(search.checkIn)} to ${formatDate(search.checkOut)} · ${guestsLabel(search.guests)}`
}
