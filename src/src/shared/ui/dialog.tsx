import * as RadixDialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import { Eyebrow } from './eyebrow'

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  step: string
  title: string
  description?: ReactNode
  children: ReactNode
}

/** Modal with the prototype's ivory header, green top rule and close button. */
export function Dialog({ open, onOpenChange, step, title, description, children }: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-40 bg-charcoal/55" />
        <RadixDialog.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-28px)] w-[min(660px,calc(100%-28px))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl bg-card text-foreground shadow-dialog"
          aria-describedby={description ? undefined : undefined}
        >
          <div className="border-t-4 border-b border-t-green border-b-border bg-ivory py-[26px] pr-16 pl-[26px]">
            <Eyebrow>{step}</Eyebrow>
            <RadixDialog.Title className="display-heading mt-2 text-[clamp(2rem,4vw,3rem)] tracking-[-0.04em]">
              {title}
            </RadixDialog.Title>
            {description ? <RadixDialog.Description className="sr-only">{description}</RadixDialog.Description> : null}
          </div>
          <div className="px-[26px] pt-6 pb-[26px] text-[0.94rem]">{children}</div>
          <RadixDialog.Close
            className="absolute top-2.5 right-2.5 grid size-11 place-items-center rounded-sm border border-border bg-card text-2xl"
            aria-label="Close dialog"
          >
            ×
          </RadixDialog.Close>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
