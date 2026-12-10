import { Eyebrow } from '../../shared/ui/eyebrow'

/** Hotel overview. Information only: dining, spa and events have no booking support yet. DEMO COPY. */
const facts = [
  { title: 'Views from every floor', text: 'Rooms and suites sit high above the city, each with floor-to-ceiling windows.' },
  { title: 'A sky-level spa', text: 'Pool, gym and treatment rooms near the top of the tower. Ask the concierge for times.' },
  { title: 'Dining all day', text: 'Breakfast, an all-day lounge and room service. Contact the hotel to reserve a table.' },
]

export function HotelIntro() {
  return (
    <section aria-labelledby="intro-title" className="page-width border-t border-border py-[clamp(40px,6vw,80px)]">
      <Eyebrow>The hotel</Eyebrow>
      <h2 id="intro-title" className="display-heading mt-2.5 max-w-[18ch] text-[clamp(2.2rem,4vw,3.4rem)]">A calm retreat at the heart of the city.</h2>
      <ul className="mt-8 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-3">
        {facts.map((fact) => (
          <li key={fact.title} className="border-t-2 border-green pt-4">
            <h3 className="font-display text-2xl tracking-[-0.03em]">{fact.title}</h3>
            <p className="mt-2 text-[0.91rem] text-muted-foreground">{fact.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
