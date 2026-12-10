import { useEffect, useMemo, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { findRoom } from '../../content/rooms'
import { hotel } from '../../content/hotel'
import { formatMoney, guestsLabel, nightsLabel } from '../../shared/lib/format'
import { Button } from '../../shared/ui/button'
import { EmptyState } from '../../shared/ui/empty-state'
import { Eyebrow } from '../../shared/ui/eyebrow'
import { StatusBadge } from '../../shared/ui/status-badge'
import { AvailabilityForm } from '../availability/AvailabilityForm'
import { useAvailability } from '../availability/api'
import { defaultSearch, parseSearch, searchToParams } from '../availability/search'

export function RoomDetail() {
  const { roomTypeId } = useParams()
  const [params] = useSearchParams()
  const room = findRoom(roomTypeId)
  const search = useMemo(() => parseSearch(params), [params])
  const availability = useAvailability(search)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus(), [roomTypeId])

  if (!room) {
    return (
      <section className="page-width py-16">
        <h1 ref={titleRef} tabIndex={-1} className="display-heading text-5xl">Room not found</h1>
        <EmptyState title="We could not find that room" className="mt-6" action={<Button asChild><Link to="/rooms">See all rooms</Link></Button>}>
          It may have been renamed. Browse all rooms and suites instead.
        </EmptyState>
      </section>
    )
  }

  const offer = availability.data?.rooms.find((item) => item.roomTypeId === room.roomTypeId)

  return (
    <article aria-labelledby="room-title">
      <div className="mx-auto grid max-w-[1920px] grid-cols-1 border-b border-border md:grid-cols-[57%_43%]">
        <img src={room.image} alt={room.alt} className="aspect-[1.6] object-cover md:aspect-auto md:h-full" />
        <div className="flex flex-col justify-center gap-4 px-[var(--gutter)] py-10">
          <Eyebrow>Rooms &amp; Suites</Eyebrow>
          <h1 id="room-title" ref={titleRef} tabIndex={-1} className="display-heading text-[clamp(3rem,6vw,5rem)]">{room.name}</h1>
          <p className="max-w-[44ch] text-muted-foreground">{room.description}</p>
          <dl className="grid max-w-md grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4">
            <Fact label="Sleeps" value={`Up to ${guestsLabel(room.maxGuests)}`} />
            <Fact label="Bed" value={room.bed} />
            <Fact label="Size" value={`${room.sizeSqm} m²`} />
            <Fact label="View" value={room.view} />
          </dl>
        </div>
      </div>

      <div className="page-width grid gap-10 py-[clamp(40px,6vw,72px)] md:grid-cols-[1fr_360px]">
        <section aria-labelledby="amenities-title">
          <h2 id="amenities-title" className="display-heading text-[2.2rem]">In the room</h2>
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {room.amenities.map((amenity) => (
              <li key={amenity} className="flex items-center gap-2"><span aria-hidden="true" className="size-1.5 rounded-full bg-green" />{amenity}</li>
            ))}
          </ul>
          <h2 className="display-heading mt-10 text-[2.2rem]">Accessibility</h2>
          <p className="mt-3 text-muted-foreground">{room.accessibility}</p>
          <p className="mt-6 text-xs text-muted-foreground">Photos, size and amenities are demo content.</p>
        </section>

        <aside aria-labelledby="book-title" className="h-fit rounded-lg border border-border border-t-4 border-t-green bg-card p-6">
          <h2 id="book-title" className="font-display text-2xl">Book this room</h2>
          {search && offer ? (
            <div className="mt-3">
              <StatusBadge status={offer.isAvailable ? 'Available' : 'Sold out'} />
              <p className="mt-3 text-[1.55rem] font-extrabold tabular-nums">{formatMoney(offer.total, availability.data!.currency)}</p>
              <p className="text-sm text-muted-foreground">Total for {nightsLabel(availability.data!.nights)} · {hotel.policies}</p>
              {offer.isAvailable && (
                <Button asChild className="mt-4 w-full">
                  <Link to={`/book/review?${new URLSearchParams({ room: room.roomTypeId, ...Object.fromEntries(searchToParams(search)) })}`}>
                    Select room <span aria-hidden="true">↗</span>
                  </Link>
                </Button>
              )}
            </div>
          ) : search && availability.isPending ? (
            <p role="status" className="mt-3 text-sm">Checking availability…</p>
          ) : search ? (
            <p className="mt-3 text-sm">This room does not fit your search. Try different dates or fewer guests.</p>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Choose dates to see the total for your stay.</p>
          )}
        </aside>
      </div>

      <div className="page-width pb-16">
        <AvailabilityForm initial={search ?? defaultSearch()} />
      </div>
    </article>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.76rem] text-muted-foreground">{label}</dt>
      <dd className="font-bold">{value}</dd>
    </div>
  )
}
