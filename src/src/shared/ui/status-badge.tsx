import { cn } from '../lib/cn'

type Status = 'Confirmed' | 'Cancelled' | 'Sold out' | 'Available'

/** Status is always written out; colour only supports it. */
export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const strong = status === 'Confirmed' || status === 'Available'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.72rem] font-bold',
        strong ? 'border-green bg-green text-white' : 'border-border bg-card text-foreground',
        className,
      )}
    >
      {status === 'Cancelled' && <span aria-hidden="true">✕</span>}
      {status === 'Confirmed' && <span aria-hidden="true">✓</span>}
      {status}
    </span>
  )
}
