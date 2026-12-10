import { Link } from 'react-router'
import type { RoomContent } from '../../content/rooms'
import { formatMoney, guestsLabel, nightsLabel } from '../../shared/lib/format'
import { Button } from '../../shared/ui/button'
import type { RoomAvailability } from '../availability/api'
import { searchToParams, type StaySearch } from '../availability/search'

export interface RoomCardProps {
  index: number
  content?: RoomContent
  /** Present after a search: the backend's availability and stay total for this room type. */
  offer?: { room: RoomAvailability; currency: string; nights: number; search: StaySearch }
  demoCurrency: string
}

export function RoomCard({ index, content, offer, demoCurrency }: RoomCardProps) {
  const roomTypeId = offer?.room.roomTypeId ?? content!.roomTypeId
  const name = offer?.room.name ?? content!.name
  const maxGuests = offer?.room.maxGuests ?? content!.maxGuests
  const available = offer ? offer.room.isAvailable : true

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative min-h-[100px] bg-wash">
        {content && <img src={content.image} alt={content.alt} className="aspect-[1.8] object-cover md:aspect-[1.6]" />}
        <span aria-hidden="true" className="absolute top-3 left-3 rounded-[3px] bg-ivory px-[7px] py-[3px] text-[0.69rem] font-bold tracking-[0.13em]">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-[18px]">
        <h3 className="font-display text-[1.85rem] leading-[1.06] tracking-[-0.04em]">
          <Link to={`/rooms/${roomTypeId}`} className="hover:underline">{name}</Link>
        </h3>
        <p className="text-[0.81rem] text-muted-foreground">
          Up to {guestsLabel(maxGuests)}
          {content && <> · {content.bed} · {content.sizeSqm} m²</>}
        </p>
        {content && <p className="mb-1 text-[0.91rem]">{content.summary}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
          {offer ? (
            <p className="text-[1.1rem] font-extrabold tabular-nums">
              {formatMoney(offer.room.total, offer.currency)}
              <small className="block text-[0.72rem] font-medium text-muted-foreground">Total for {nightsLabel(offer.nights)}</small>
            </p>
          ) : content ? (
            <p className="text-[1.1rem] font-extrabold tabular-nums">
              {formatMoney(content.fromRate, demoCurrency)}
              <small className="block text-[0.72rem] font-medium text-muted-foreground">Per night · demo price</small>
            </p>
          ) : <span />}
          {offer ? (
            available ? (
              <Button asChild variant="outline" className="min-h-11">
                <Link
                  to={`/book/review?${new URLSearchParams({ room: roomTypeId, ...Object.fromEntries(searchToParams(offer.search)) })}`}
                >
                  Select room<span className="sr-only">, {name}</span> <span aria-hidden="true">↗</span>
                </Link>
              </Button>
            ) : (
              <Button variant="outline" disabled className="min-h-11">Sold out<span className="sr-only">, {name}</span></Button>
            )
          ) : (
            <Button asChild variant="outline" className="min-h-11">
              <Link to={`/rooms/${roomTypeId}`}>
                View room<span className="sr-only">, {name}</span> <span aria-hidden="true">↗</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
