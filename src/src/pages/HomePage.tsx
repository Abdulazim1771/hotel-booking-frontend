import { HotelIntro } from '../features/hotel/HotelIntro'
import { Hero } from '../features/hotel/Hero'
import { AvailabilityForm } from '../features/availability/AvailabilityForm'
import { defaultSearch } from '../features/availability/search'
import { RoomResults } from '../features/rooms/RoomResults'
import { resultsSummary } from '../features/rooms/summary'
import { useAvailability } from '../features/availability/api'
import { SectionHeading } from '../shared/ui/section-heading'

export function HomePage() {
  const query = useAvailability(null)
  return (
    <>
      <Hero />
      <div className="page-width relative -mt-5 md:-mt-10">
        <AvailabilityForm initial={defaultSearch()} />
      </div>
      <section aria-labelledby="rooms-title" className="page-width pt-[clamp(47px,6vw,88px)] pb-[clamp(48px,8vw,100px)]">
        <SectionHeading
          eyebrow="Find your room"
          id="rooms-title"
          title="Stay among the clouds."
          aside={<p className="max-w-[34ch] text-[0.91rem] text-muted-foreground">{resultsSummary(null, query)}</p>}
        />
        <RoomResults search={null} query={query} />
      </section>
      <HotelIntro />
    </>
  )
}
