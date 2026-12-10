import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '../lib/cn'

export const inputClass =
  'min-h-10 w-full min-w-0 rounded-sm border border-input bg-card px-2.5 py-1.5 text-[0.95rem] font-medium text-foreground aria-[invalid=true]:border-charcoal aria-[invalid=true]:border-2'

interface FieldProps {
  label: ReactNode
  hint?: ReactNode
  error?: string
  className?: string
  children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode
}

/** A labelled control with an optional hint and a written error message. */
export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('grid gap-1', className)}>
      <label htmlFor={id} className="text-xs font-bold">{label}</label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && <p id={hintId} className="text-xs text-muted-foreground">{hint}</p>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}

export function FieldError({ className, children, ...props }: ComponentProps<'p'>) {
  return (
    <p className={cn('flex items-center gap-1.5 text-sm font-bold', className)} {...props}>
      <span aria-hidden="true">!</span>
      <span><span className="sr-only">Error: </span>{children}</span>
    </p>
  )
}
