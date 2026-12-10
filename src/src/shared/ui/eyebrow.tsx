import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

/** Small uppercase green label with a dot, used above headings. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-[9px] text-[0.69rem] font-extrabold uppercase leading-snug tracking-[0.16em] text-green', className)}>
      <span aria-hidden="true" className="size-[7px] flex-none rounded-full bg-green" />
      {children}
    </p>
  )
}
