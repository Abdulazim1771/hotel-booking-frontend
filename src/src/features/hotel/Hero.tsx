import { useEffect, useRef } from 'react'
import { hotel } from '../../content/hotel'
import { Eyebrow } from '../../shared/ui/eyebrow'

export function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [])
  return (
    <section aria-labelledby="hero-title" className="relative mx-auto grid max-w-[1920px] grid-cols-1 border-b border-border bg-ivory md:grid-cols-[43%_57%]">
      <div className="flex flex-col justify-center px-[var(--gutter)] pt-9 pb-[30px] md:min-h-[clamp(410px,37vw,545px)] md:pt-[54px] md:pr-6 md:pb-[92px] lg:pl-[max(var(--gutter),calc((100vw-1240px)/2))]">
        <Eyebrow>{hotel.kicker}</Eyebrow>
        <h1
          id="hero-title"
          ref={titleRef}
          tabIndex={-1}
          className="mt-[15px] font-display text-[clamp(3.3rem,10vw,4.6rem)] leading-[0.99] tracking-[-0.068em] md:mt-[27px] md:text-[clamp(3.3rem,5.5vw,5.7rem)]"
        >
          {hotel.headline[0]}<br /><em>{hotel.headline[1]}</em>
        </h1>
        <p className="mt-[15px] max-w-[360px] text-[clamp(0.92rem,1.4vw,1.07rem)] text-muted-foreground md:mt-[26px]">{hotel.intro}</p>
      </div>
      <figure className="relative isolate m-0 min-h-[clamp(160px,41vw,275px)] min-w-0 bg-stone md:min-h-0">
        <img src={hotel.heroImage} alt={hotel.heroAlt} fetchPriority="high" className="absolute inset-0 h-full object-cover object-[54%_53%]" />
        <figcaption className="absolute right-[var(--gutter)] bottom-[35px] flex items-center gap-[9px] bg-ivory px-2.5 py-[5px] text-[0.65rem] font-bold uppercase tracking-[0.14em] md:bottom-[68px]">
          <span className="text-green">01</span> {hotel.heroCaption}
        </figcaption>
      </figure>
    </section>
  )
}
