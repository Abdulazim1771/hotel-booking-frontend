import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export function EmptyState({ title, children, action, headingLevel = 3, className }: {
  title: string
  children?: ReactNode
  action?: ReactNode
  headingLevel?: 2 | 3
  className?: string
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <div className={cn('col-span-full rounded-lg border border-border bg-card p-[clamp(22px,5vw,52px)]', className)}>
      <Heading className="mb-1 text-[1.08rem] font-bold">{title}</Heading>
      {children && <div className="text-muted-foreground">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
