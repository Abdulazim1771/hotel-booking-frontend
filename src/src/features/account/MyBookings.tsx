import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { Booking } from './bookings'
import { isApiError } from '../../shared/api/errors'
import { formatDate, todayIso } from '../../shared/lib/dates'
import { formatMoney, guestsLabel } from '../../shared/lib/format'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { EmptyState } from '../../shared/ui/empty-state'
import { FieldError } from '../../shared/ui/field'
import { SectionHeading } from '../../shared/ui/section-heading'
import { LoadingText } from '../../shared/ui/spinner'
import { StatusBadge } from '../../shared/ui/status-badge'
import { useCancelBooking, useMyBookings } from './bookings'

export function MyBookings() {
  const bookings = useMyBookings()
  const [cancelling, setCancelling] = useState<Booking | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus(), [])

  return (
    <section className="page-width min-h-[calc(100vh-168px)] py-[clamp(35px,6vw,82px)]" aria-labelledby="bookings-title">
      <SectionHeading
        as="h1"
        id="bookings-title"
        titleRef={titleRef}
        eyebrow="Guest area"
        title="My bookings"
        className="md:items-center"
        aside={<Button asChild variant="outline"><Link to="/rooms">Find a room <span aria-hidden="true">↗</span></Link></Button>}
      />
      <p className="mb-[26px] text-[0.91rem] text-muted-foreground">See your stay details and manage upcoming reservations.</p>
      <div aria-live="polite">
        {bookings.isPending && <LoadingText>Loading your bookings…</LoadingText>}
        {bookings.isError && <EmptyState title="Your bookings could not be loaded" headingLevel={2}>Please try again in a moment.</EmptyState>}
        {bookings.data?.length === 0 && (
          <EmptyState title="No bookings yet" headingLevel={2}>Your confirmed stays will appear here.</EmptyState>
        )}
        {bookings.data?.map((booking) => (
          <article key={booking.reference} className="mb-3 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-[22px]">
            <div>
              <StatusBadge status={booking.status} />
              <h2 className="mt-[7px] mb-[3px] font-display text-[1.7rem]">{booking.roomName} · {booking.reference}</h2>
              <p className="text-[0.89rem] text-muted-foreground">
                {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} · {guestsLabel(booking.guests)} · {formatMoney(booking.total, booking.currency)} · pay at the hotel
              </p>
              <p className="text-[0.81rem] text-muted-foreground">Room category reserved; the hotel assigns your room number at check-in.</p>
            </div>
            {booking.status === 'Confirmed' && booking.checkIn > todayIso() && (
              <Button variant="outline" onClick={() => setCancelling(booking)}>Cancel booking</Button>
            )}
          </article>
        ))}
      </div>
      {cancelling && <CancelDialog booking={cancelling} onClose={() => setCancelling(null)} />}
    </section>
  )
}

function CancelDialog({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const cancel = useCancelBooking()
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} step="My bookings" title="Cancel this booking?">
      <p>{booking.roomName} · {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} · {booking.reference}</p>
      <div className="mt-[18px] flex flex-wrap gap-3">
        <Button variant="outline" disabled={cancel.isPending} onClick={() => cancel.mutate(booking.reference, { onSuccess: onClose })}>
          Yes, cancel booking
        </Button>
        <Button onClick={onClose}>Keep booking</Button>
      </div>
      {cancel.isError && (
        <FieldError role="alert" className="mt-3">
          {isApiError(cancel.error) && cancel.error.conflict?.code === 'cancellation_closed'
            ? 'This booking can no longer be cancelled online. Please contact the hotel.'
            : 'The booking could not be cancelled. Please try again.'}
        </FieldError>
      )}
    </Dialog>
  )
}
