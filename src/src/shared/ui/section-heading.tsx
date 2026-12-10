import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Eyebrow } from './eyebrow'

/** Eyebrow + display heading on the left, an optional note or action on the right. */
export function SectionHeading({ eyebrow, title, id, as = 'h2', aside, className, titleRef }: {
  eyebrow: string
  title: ReactNode
  id?: string
  as?: 'h1' | 'h2'
  aside?: ReactNode
  className?: string
  titleRef?: React.Ref<HTMLHeadingElement>
}) {
  const Heading = as
  return (
    <div className={cn('mb-[22px] flex flex-col items-start justify-between gap-x-7 gap-y-3.5 md:flex-row md:items-end', className)}>
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading
          id={id}
          ref={titleRef}
          tabIndex={-1}
          className={cn('display-heading', as === 'h1' ? 'mt-[9px] text-[clamp(2.7rem,6vw,5rem)]' : 'mt-2.5 text-[clamp(2.45rem,4.6vw,4rem)]')}
        >
          {title}
        </Heading>
      </div>
      {aside}
    </div>
  )
}
