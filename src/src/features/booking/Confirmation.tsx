import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { formatDate } from '../../shared/lib/dates'
import { formatMoney, guestsLabel } from '../../shared/lib/format'
import { Button } from '../../shared/ui/button'
import { EmptyState } from '../../shared/ui/empty-state'
import { SectionHeading } from '../../shared/ui/section-heading'
import { LoadingText } from '../../shared/ui/spinner'
import { useBooking } from '../account/bookings'

export function Confirmation() {
  const { reference = '' } = useParams()
  const booking = useBooking(reference)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus(), [])

  return (
    <section className="page-width min-h-[calc(100vh-168px)] py-[clamp(35px,6vw,82px)]" aria-labelledby="confirmation-title">
      <SectionHeading as="h1" id="confirmation-title" titleRef={titleRef} eyebrow="Booking confirmed" title="We look forward to your stay." />
      {booking.isPending && <LoadingText>Loading your booking…</LoadingText>}
      {booking.isError && (
        <EmptyState title="We could not load this booking" headingLevel={2} action={<Button asChild><Link to="/my-bookings">View my bookings</Link></Button>}>
          Your booking may still be confirmed. Check My bookings.
        </EmptyState>
      )}
      {booking.data && (
        <div className="max-w-2xl rounded-lg border border-border border-t-4 border-t-green bg-card p-[26px]">
          <p className="text-sm text-muted-foreground">Booking reference</p>
          <p className="font-display text-[clamp(2.4rem,5vw,3.4rem)] leading-none tracking-[-0.03em]">{booking.data.reference}</p>
          <p className="mt-4">
            {booking.data.roomName} · {formatDate(booking.data.checkIn)} to {formatDate(booking.data.checkOut)} · {guestsLabel(booking.data.guests)}
          </p>
          <p className="mt-2.5 text-muted-foreground">Your total is {formatMoney(booking.data.total, booking.data.currency)}, payable at the hotel.</p>
          <Button asChild className="mt-[18px]"><Link to="/my-bookings">View my bookings <span aria-hidden="true">↗</span></Link></Button>
        </div>
      )}
    </section>
  )
}
