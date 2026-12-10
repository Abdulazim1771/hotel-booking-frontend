import { useState, type FormEvent } from 'react'
import { EmptyState } from '../../shared/ui/empty-state'
import { Button } from '../../shared/ui/button'
import { FieldError, inputClass } from '../../shared/ui/field'
import { LoadingText } from '../../shared/ui/spinner'
import { useRates, useSaveRates } from './api'

export function Rates() {
  const rates = useRates()
  const save = useSaveRates()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next: Record<string, string> = {}
    const values = (rates.data ?? []).map((rate) => {
      const nightlyRate = Number(form.get(rate.roomTypeId))
      if (!Number.isInteger(nightlyRate) || nightlyRate < 1 || nightlyRate > 9999) {
        next[rate.roomTypeId] = 'Enter a whole amount from 1 to 9,999.'
      }
      return { roomTypeId: rate.roomTypeId, nightlyRate }
    })
    setErrors(next)
    if (Object.keys(next).length === 0) save.mutate(values)
  }

  return (
    <section aria-labelledby="rates-title">
      <h2 id="rates-title" className="display-heading text-[clamp(2rem,3vw,3rem)]">Nightly rates</h2>
      <p className="mt-1 text-[0.91rem] text-muted-foreground">Updates apply to future bookings. Confirmed bookings keep their totals.</p>
      {rates.isPending && <LoadingText>Loading rates…</LoadingText>}
      {rates.isError && <EmptyState title="Rates could not be loaded" className="mt-4">Please try again in a moment.</EmptyState>}
      {rates.data && (
        <form onSubmit={onSubmit} noValidate onChange={() => save.reset()}>
          <div className="my-[18px] grid grid-cols-1 gap-3 md:grid-cols-3">
            {rates.data.map((rate) => (
              <label key={rate.roomTypeId} className="grid gap-1 rounded-md border border-border bg-card p-3.5 text-xs font-bold">
                {rate.name} <span className="font-normal text-muted-foreground">{rate.currency} per night</span>
                <input
                  name={rate.roomTypeId}
                  type="number"
                  min={1}
                  max={9999}
                  step={1}
                  required
                  defaultValue={rate.nightlyRate}
                  className={inputClass}
                  aria-invalid={errors[rate.roomTypeId] ? true : undefined}
                  aria-describedby={errors[rate.roomTypeId] ? `rate-error-${rate.roomTypeId}` : undefined}
                />
                {errors[rate.roomTypeId] && <FieldError id={`rate-error-${rate.roomTypeId}`}>{errors[rate.roomTypeId]}</FieldError>}
              </label>
            ))}
          </div>
          <Button type="submit" arrow disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save rates'}</Button>
          <p role="status" className="mt-3 text-[0.87rem] font-bold">
            {save.isSuccess && 'Rates saved.'}
            {save.isError && 'Rates could not be saved. Please try again.'}
          </p>
        </form>
      )}
    </section>
  )
}
