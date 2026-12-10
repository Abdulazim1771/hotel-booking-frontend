import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

/**
 * Primary: lime with charcoal text (MASTER.md). Outline: transparent with a charcoal border.
 * Guest pages add a trailing ↗ with `arrow`.
 */
const buttonVariants = cva(
  'inline-flex min-h-[46px] items-center justify-center gap-3 rounded-md border px-[17px] py-2.5 text-center text-[0.87rem] font-bold leading-tight transition-colors duration-150 disabled:border-border disabled:bg-wash disabled:text-muted-foreground disabled:shadow-none',
  {
    variants: {
      variant: {
        primary: 'border-transparent bg-primary text-primary-foreground hover:shadow-[inset_0_0_0_2px_var(--color-charcoal)]',
        outline: 'border-charcoal bg-transparent text-foreground hover:bg-wash',
        ghost: 'border-transparent bg-transparent text-foreground hover:bg-wash',
      },
      size: {
        md: '',
        lg: 'min-h-[54px] px-7 py-3',
        sm: 'min-h-[40px] px-3 py-1.5',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    arrow?: boolean
  }

export function Button({ className, variant, size, asChild, arrow, children, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...(asChild ? {} : { type: type ?? 'button' })}
      {...props}
    >
      {asChild ? children : (
        <>
          {children}
          {arrow && <span aria-hidden="true" className="text-[1.05em]">↗</span>}
        </>
      )}
    </Comp>
  )
}

