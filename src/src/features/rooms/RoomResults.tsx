import { findRoom, roomIndex, rooms as catalogue } from '../../content/rooms'
import { hotel } from '../../content/hotel'
import { isApiError } from '../../shared/api/errors'
import { EmptyState } from '../../shared/ui/empty-state'
import { LoadingText } from '../../shared/ui/spinner'
import type { useAvailability } from '../availability/api'
import type { StaySearch } from '../availability/search'
import { RoomCard } from './RoomCard'

const grid = 'grid grid-cols-1 gap-[clamp(13px,2vw,24px)] md:grid-cols-3'

export function RoomResults({ search, query }: { search: StaySearch | null; query: ReturnType<typeof useAvailability> }) {
  if (!search) {
    return (
      <div className={grid}>
        {catalogue.map((room, index) => (
          <RoomCard key={room.roomTypeId} index={index} content={room} demoCurrency={hotel.demoCurrency} />
        ))}
      </div>
    )
  }

  if (query.isPending) return <LoadingText>Checking availability…</LoadingText>

  if (query.isError) {
    const error = query.error
    const message = isApiError(error) && error.kind === 'validation'
      ? error.fieldError('checkIn') ?? error.fieldError('checkOut') ?? error.fieldError('guests') ?? 'Check your dates and guests.'
      : 'We could not check availability right now. Please try again in a moment.'
    return (
      <div role="alert">
        <EmptyState title="Availability is not available">{message}</EmptyState>
      </div>
    )
  }

  const data = query.data
  const roomsInOrder = [...data.rooms].sort((a, b) => order(a.roomTypeId) - order(b.roomTypeId))
  const anyAvailable = roomsInOrder.some((room) => room.isAvailable)

  return (
    <div className={grid} aria-busy={query.isFetching}>
      {roomsInOrder.map((room, index) => (
        <RoomCard
          key={room.roomTypeId}
          index={index}
          content={findRoom(room.roomTypeId)}
          offer={{ room, currency: data.currency, nights: data.nights, search }}
          demoCurrency={hotel.demoCurrency}
        />
      ))}
      {!anyAvailable && (
        <EmptyState title="No rooms for these dates">Try changing your dates or the number of guests.</EmptyState>
      )}
    </div>
  )
}

function order(roomTypeId: string) {
  const index = roomIndex(roomTypeId)
  return index === -1 ? Number.MAX_SAFE_INTEGER : index
}
