import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { isApiError } from '../../shared/api/errors'
import { Button } from '../../shared/ui/button'
import { Field, FieldError, inputClass } from '../../shared/ui/field'
import { SectionHeading } from '../../shared/ui/section-heading'
import { safeNext } from './next'
import { useSignIn, type Role } from './session'

const signInSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email address.').pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.'),
})

type SignInValues = z.infer<typeof signInSchema>

export function SignIn() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const signIn = useSignIn()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const role: Role = params.get('as') === 'staff' ? 'staff' : 'guest'
  const next = safeNext(params.get('next'), role === 'staff' ? '/staff/arrivals' : '/my-bookings')
  const { register, handleSubmit, formState: { errors } } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => titleRef.current?.focus(), [])

  const onSubmit = handleSubmit((values) =>
    signIn.mutate(values, { onSuccess: () => navigate(next, { replace: true }) }))

  const failure = signIn.isError
    ? isApiError(signIn.error) && signIn.error.kind === 'unauthorized'
      ? 'The email or password is incorrect.'
      : 'Sign-in is not available right now. Please try again.'
    : null

  return (
    <section className="page-width min-h-[calc(100vh-168px)] py-[clamp(35px,6vw,82px)]" aria-labelledby="sign-in-title">
      <SectionHeading as="h1" id="sign-in-title" titleRef={titleRef} eyebrow={role === 'staff' ? 'Hotel operations' : 'Guest sign-in'} title="Sign in to continue" />
      <form
        aria-label="Sign in"
        noValidate
        onSubmit={onSubmit}
        onChange={() => signIn.isError && signIn.reset()}
        className="grid max-w-xl gap-4 rounded-lg border border-border bg-card p-[26px]"
      >
        {next.startsWith('/book/') && <p>Your room and dates are saved while you sign in.</p>}
        <Field label="Email" error={errors.email?.message}>
          {(props) => <input type="email" autoComplete="username" className={inputClass} {...props} {...register('email')} />}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {(props) => <input type="password" autoComplete="current-password" className={inputClass} {...props} {...register('password')} />}
        </Field>
        <div>
          <Button type="submit" arrow disabled={signIn.isPending}>{signIn.isPending ? 'Signing in…' : 'Sign in'}</Button>
        </div>
        {failure && <FieldError role="alert">{failure}</FieldError>}
        {import.meta.env.DEV && (
          <p className="text-[0.81rem] text-muted-foreground">
            Development accounts: guest@example.com / guest-password and staff@example.com / staff-password.
          </p>
        )}
      </form>
    </section>
  )
}
