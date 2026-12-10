import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { findRoom } from '../../content/rooms'
import { hotel } from '../../content/hotel'
import { isApiError } from '../../shared/api/errors'
import type { BookingConflict } from '../../shared/api/proposed'
import { formatDate } from '../../shared/lib/dates'
import { formatMoney, guestsLabel, nightsLabel } from '../../shared/lib/format'
import { Button } from '../../shared/ui/button'
import { EmptyState } from '../../shared/ui/empty-state'
import { FieldError } from '../../shared/ui/field'
import { SectionHeading } from '../../shared/ui/section-heading'
import { LoadingText } from '../../shared/ui/spinner'
import { useAvailability } from '../availability/api'
import { parseSearch, searchToParams } from '../availability/search'
import { attemptKey, newIdempotencyKey, useCreateBooking } from './api'

export function BookingReview() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const roomTypeId = params.get('room') ?? ''
  const search = useMemo(() => parseSearch(params), [params])
  const availability = useAvailability(search)
  const createBooking = useCreateBooking()
  const [priceChange, setPriceChange] = useState<{ from: number; to: number } | null>(null)
  const [soldOut, setSoldOut] = useState(false)
  const keyRef = useRef<{ attempt: string; key: string } | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus(), [])

  const roomsLink = search ? `/rooms?${searchToParams(search)}` : '/rooms'

  if (!search || !roomTypeId) {
    return (
      <Page titleRef={titleRef} title="Choose your dates first">
        <EmptyState title="This booking link is incomplete" headingLevel={2} action={<Button asChild><Link to="/rooms">Find a room</Link></Button>}>
          Search for dates and choose a room to review your stay.
        </EmptyState>
      </Page>
    )
  }

  if (availability.isPending) return <Page titleRef={titleRef} title="Review your stay"><LoadingText>Checking the latest price…</LoadingText></Page>

  const offer = availability.data?.rooms.find((room) => room.roomTypeId === roomTypeId)
  const content = findRoom(roomTypeId)

  if (availability.isError || !availability.data || !offer) {
    return (
      <Page titleRef={titleRef} title="Review your stay">
        <EmptyState title="This room is not available to book" headingLevel={2} action={<Button asChild><Link to={roomsLink}>Back to rooms</Link></Button>}>
          We could not confirm this room for your dates. Choose another room or change your search.
        </EmptyState>
      </Page>
    )
  }

  const { currency, nights } = availability.data
  const total = priceChange?.to ?? offer.total

  if (!offer.isAvailable || soldOut) {
    return (
      <Page titleRef={titleRef} step="Availability changed" title="That room is sold out">
        <div role="alert">
          <EmptyState title={`${offer.name} is no longer available`} headingLevel={2} action={<Button asChild arrow><Link to={roomsLink}>Back to rooms</Link></Button>}>
            Your dates are kept. Try a different room or change your travel dates.
          </EmptyState>
        </div>
      </Page>
    )
  }

  const confirm = () => {
    const request = { roomTypeId, ...search, expectedTotal: total }
    const attempt = attemptKey(request)
    if (keyRef.current?.attempt !== attempt) keyRef.current = { attempt, key: newIdempotencyKey() }
    createBooking.mutate(
      { request, idempotencyKey: keyRef.current.key },
      {
        onSuccess: (booking) => navigate(`/book/confirmation/${encodeURIComponent(booking.reference)}`),
        onError: (error) => {
          if (!isApiError(error) || error.kind !== 'conflict') return
          const conflict = error.problem as unknown as BookingConflict | undefined
          if (conflict?.code === 'price_changed' && typeof conflict.total === 'number') {
            setPriceChange({ from: total, to: conflict.total })
            createBooking.reset()
          } else {
            setSoldOut(true)
          }
        },
      },
    )
  }

  const errorText = createBooking.isError && !(isApiError(createBooking.error) && createBooking.error.kind === 'conflict')
    ? isApiError(createBooking.error) && createBooking.error.kind === 'unauthorized'
      ? 'Your session has ended. Sign in again to finish booking.'
      : 'We could not confirm your booking. Your choices are kept; please try again.'
    : null

  return (
    <Page titleRef={titleRef} title={offer.name}>
      <div className="grid max-w-3xl gap-6 rounded-lg border border-border bg-card p-[26px] md:grid-cols-[200px_1fr]">
        {content && <img src={content.image} alt={content.alt} className="aspect-[1.4] rounded-md object-cover" />}
        <div>
          <dl className="mb-[15px] grid grid-cols-2 gap-x-4 gap-y-3.5 border-b border-border pb-[15px]">
            <SummaryItem label="Check-in" value={formatDate(search.checkIn)} />
            <SummaryItem label="Check-out" value={formatDate(search.checkOut)} />
            <SummaryItem label="Guests" value={guestsLabel(search.guests)} />
            <SummaryItem label="Nights" value={String(nights)} />
          </dl>
          {priceChange && (
            <div role="alert" className="mb-4 rounded-md border-2 border-charcoal bg-wash p-3 text-sm">
              <p className="font-bold">The price has changed</p>
              <p>The total is now {formatMoney(priceChange.to, currency)} (was {formatMoney(priceChange.from, currency)}). Please confirm again to book at the new price.</p>
            </div>
          )}
          <div className="mb-[7px] flex items-center justify-between gap-2">
            <span>Total for {nightsLabel(nights)}</span>
            <strong className="text-[1.55rem] tabular-nums">{formatMoney(total, currency)}</strong>
          </div>
          <p className="text-muted-foreground">Pay at the hotel. {hotel.cancellation} Taxes and fees are shown here once the hotel supplies them.</p>
          <div className="mt-[18px] flex flex-wrap gap-3">
            <Button arrow onClick={confirm} disabled={createBooking.isPending}>
              {createBooking.isPending ? 'Confirming…' : priceChange ? 'Confirm at new price' : 'Confirm booking'}
            </Button>
            <Button asChild variant="outline"><Link to={roomsLink}>Change room</Link></Button>
          </div>
          {errorText && <FieldError role="alert" className="mt-3">{errorText}</FieldError>}
        </div>
      </div>
    </Page>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.76rem] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-extrabold">{value}</dd>
    </div>
  )
}

function Page({ title, step = 'Review your stay', titleRef, children }: {
  title: string
  step?: string
  titleRef: React.Ref<HTMLHeadingElement>
  children: React.ReactNode
}) {
  return (
    <section className="page-width min-h-[calc(100vh-168px)] py-[clamp(35px,6vw,82px)]" aria-labelledby="review-title">
      <SectionHeading as="h1" id="review-title" titleRef={titleRef} eyebrow={step} title={title} />
      {children}
    </section>
  )
}
