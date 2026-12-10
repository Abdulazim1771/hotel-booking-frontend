import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { Role } from '../../shared/api/proposed'
import { Button } from '../../shared/ui/button'
import { FieldError } from '../../shared/ui/field'
import { SectionHeading } from '../../shared/ui/section-heading'
import { safeNext } from './next'
import { useSignIn } from './session'

export function SignIn() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const signIn = useSignIn()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const role: Role = params.get('as') === 'staff' ? 'staff' : 'guest'
  const next = safeNext(params.get('next'), role === 'staff' ? '/staff/arrivals' : '/my-bookings')

  useEffect(() => titleRef.current?.focus(), [])

  return (
    <section className="page-width min-h-[calc(100vh-168px)] py-[clamp(35px,6vw,82px)]" aria-labelledby="sign-in-title">
      <SectionHeading as="h1" id="sign-in-title" titleRef={titleRef} eyebrow={role === 'staff' ? 'Hotel operations' : 'Guest sign-in'} title="Sign in to continue" />
      <div className="max-w-xl rounded-lg border border-border bg-card p-[26px]">
        {next.startsWith('/book/') && <p>Your room and dates are saved while you sign in.</p>}
        <p className="mt-2.5 text-muted-foreground">
          Real sign-in arrives with the backend's booking phase. Use a demo account to preview the flow.
        </p>
        <Button
          className="mt-[18px]"
          arrow
          disabled={signIn.isPending}
          onClick={() => signIn.mutate(role, { onSuccess: () => navigate(next, { replace: true }) })}
        >
          {role === 'staff' ? 'Continue as demo staff' : 'Continue as demo guest'}
        </Button>
        {signIn.isError && (
          <FieldError role="alert" className="mt-3">Sign-in is not available right now. Please try again.</FieldError>
        )}
      </div>
    </section>
  )
}
