import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

/** Scrollable table wrapper; focusable so keyboard users can scroll it. */
export function Table({ label, className, ...props }: ComponentProps<'table'> & { label: string }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border bg-card" tabIndex={0} role="region" aria-label={label}>
      <table className={cn('w-full border-collapse whitespace-nowrap text-[0.9rem]', className)} {...props} />
    </div>
  )
}

export function Th({ className, ...props }: ComponentProps<'th'>) {
  return <th scope="col" className={cn('border-b border-border bg-wash px-4 py-3 text-left text-[0.78rem]', className)} {...props} />
}

export function Td({ className, ...props }: ComponentProps<'td'>) {
  return <td className={cn('border-b border-border px-4 py-3 text-left [tr:last-child_&]:border-b-0', className)} {...props} />
}
