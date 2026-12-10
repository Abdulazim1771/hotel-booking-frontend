import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { AvailabilityForm } from '../features/availability/AvailabilityForm'
import { useAvailability } from '../features/availability/api'
import { defaultSearch, parseSearch } from '../features/availability/search'
import { RoomResults } from '../features/rooms/RoomResults'
import { resultsSummary } from '../features/rooms/summary'
import { isApiError } from '../shared/api/errors'
import { SectionHeading } from '../shared/ui/section-heading'

export function RoomsPage() {
  const [params] = useSearchParams()
  const search = useMemo(() => parseSearch(params), [params])
  const query = useAvailability(search)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus(), [params])

  const error = query.error
  const serverErrors = isApiError(error) && error.kind === 'validation'
    ? { checkIn: error.fieldError('checkIn'), checkOut: error.fieldError('checkOut'), guests: error.fieldError('guests') }
    : undefined

  return (
    <section aria-labelledby="rooms-title" className="page-width pt-[clamp(35px,6vw,72px)] pb-[clamp(48px,8vw,100px)]">
      <SectionHeading
        as="h1"
        eyebrow="Rooms & Suites"
        id="rooms-title"
        titleRef={titleRef}
        title="Stay among the clouds."
        aside={<p className="max-w-[34ch] text-[0.91rem] text-muted-foreground" aria-live="polite">{resultsSummary(search, query)}</p>}
      />
      <div className="mb-8">
        <AvailabilityForm key={params.toString()} initial={search ?? defaultSearch()} serverErrors={serverErrors} />
      </div>
      <h2 className="sr-only">Room results</h2>
      <RoomResults search={search} query={query} />
    </section>
  )
}
