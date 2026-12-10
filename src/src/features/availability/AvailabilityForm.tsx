import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { MAX_GUESTS } from '../../shared/lib/config'
import { addDays, todayIso } from '../../shared/lib/dates'
import { guestsLabel } from '../../shared/lib/format'
import { Button } from '../../shared/ui/button'
import { FieldError } from '../../shared/ui/field'
import { searchLimits, searchToParams, staySchema, type StayFormValues, type StaySearch } from './search'

const controlClass =
  'min-h-10 w-full min-w-0 rounded-sm border-0 bg-card px-0.5 py-[3px] text-base font-medium text-foreground max-md:min-h-11'

/** The horizontal booking bar from the prototype. Submits to /rooms with the search in the URL. */
export function AvailabilityForm({ initial, serverErrors }: {
  initial: StaySearch
  serverErrors?: Partial<Record<'checkIn' | 'checkOut' | 'guests', string>>
}) {
  const navigate = useNavigate()
  const today = todayIso()
  const limits = searchLimits(today)
  const schema = useMemo(() => staySchema(today), [today])
  const {
    register, handleSubmit, control, formState: { errors },
  } = useForm<StayFormValues, unknown, StaySearch>({
    resolver: zodResolver(schema),
    defaultValues: initial,
    shouldFocusError: true,
  })

  const checkIn = useWatch({ control, name: 'checkIn' })
  const checkOutMin = checkIn && checkIn >= limits.checkInMin ? addDays(checkIn, 1) : addDays(today, 1)
  const errorMessage =
    errors.checkIn?.message ?? errors.checkOut?.message ?? serverErrors?.checkIn ?? serverErrors?.checkOut ?? serverErrors?.guests
  const invalid = (name: 'checkIn' | 'checkOut') => Boolean(errors[name] ?? serverErrors?.[name])

  return (
    <form
      aria-label="Check room availability"
      noValidate
      onSubmit={handleSubmit((values) => navigate(`/rooms?${searchToParams(values)}`))}
      className="grid grid-cols-2 items-center gap-2.5 rounded-lg border border-border bg-card p-3 shadow-bar md:grid-cols-[1fr_1fr_0.8fr_auto] md:gap-0 md:p-[15px]"
    >
      <label className="grid min-w-0 gap-1 px-1.5 text-xs font-bold md:border-r md:border-border md:px-[clamp(12px,2vw,24px)] md:py-[3px]">
        Check-in
        <input
          type="date"
          className={controlClass}
          min={limits.checkInMin}
          max={limits.checkInMax}
          aria-invalid={invalid('checkIn') || undefined}
          aria-describedby={invalid('checkIn') ? 'date-error' : undefined}
          {...register('checkIn')}
        />
      </label>
      <label className="grid min-w-0 gap-1 px-1.5 text-xs font-bold md:border-r md:border-border md:px-[clamp(12px,2vw,24px)] md:py-[3px]">
        Check-out
        <input
          type="date"
          className={controlClass}
          min={checkOutMin}
          max={limits.checkOutMax}
          aria-invalid={invalid('checkOut') || undefined}
          aria-describedby={invalid('checkOut') ? 'date-error' : undefined}
          {...register('checkOut')}
        />
      </label>
      <label className="col-span-2 grid min-w-0 gap-1 border-t border-border px-1.5 pt-2 text-xs font-bold md:col-span-1 md:border-t-0 md:px-[clamp(12px,2vw,24px)] md:py-[3px]">
        Guests
        <select className={controlClass} {...register('guests')}>
          {Array.from({ length: MAX_GUESTS }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>{guestsLabel(count)}</option>
          ))}
        </select>
      </label>
      <Button type="submit" size="lg" arrow className="col-span-2 whitespace-nowrap md:col-span-1">
        Check availability
      </Button>
      {errorMessage && (
        <FieldError id="date-error" role="alert" className="col-span-full mt-3 border-t border-border p-3">
          {errorMessage}
        </FieldError>
      )}
    </form>
  )
}
