import { useSearchParams } from 'react-router'
import { isIsoDate, todayIso } from '../../shared/lib/dates'
import { formatDate } from '../../shared/lib/dates'
import { EmptyState } from '../../shared/ui/empty-state'
import { inputClass } from '../../shared/ui/field'
import { LoadingText } from '../../shared/ui/spinner'
import { Table, Td, Th } from '../../shared/ui/table'
import { useArrivals } from './api'

export function Arrivals() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('date')
  const date = isIsoDate(requested) ? requested : todayIso()
  const arrivals = useArrivals(date)

  return (
    <section aria-labelledby="arrivals-title">
      <div className="mb-[18px] flex flex-col items-start justify-between gap-3.5 md:flex-row md:items-end">
        <h2 id="arrivals-title" className="display-heading text-[clamp(2rem,3vw,3rem)]">Arrivals</h2>
        <label className="grid gap-1 text-xs font-bold">
          Arrival date
          <input
            type="date"
            className={inputClass}
            value={date}
            required
            onChange={(event) => isIsoDate(event.target.value) && setParams({ date: event.target.value }, { replace: true })}
          />
        </label>
      </div>
      <div aria-live="polite">
        {arrivals.isPending && <LoadingText>Loading arrivals…</LoadingText>}
        {arrivals.isError && <EmptyState title="Arrivals could not be loaded">Please try again in a moment.</EmptyState>}
        {arrivals.data?.length === 0 && (
          <EmptyState title="No confirmed arrivals">No guests arrive on {formatDate(date)}. Choose a different arrival date.</EmptyState>
        )}
        {arrivals.data && arrivals.data.length > 0 && (
          <Table label={`Confirmed arrivals on ${formatDate(date)}`}>
            <thead>
              <tr><Th>Guest</Th><Th>Room type</Th><Th>Guests</Th><Th>Departs</Th><Th>Reference</Th></tr>
            </thead>
            <tbody>
              {arrivals.data.map((arrival) => (
                <tr key={arrival.reference}>
                  <Td>{arrival.guestName}</Td>
                  <Td>{arrival.roomName}</Td>
                  <Td>{arrival.guests}</Td>
                  <Td>{formatDate(arrival.checkOut)}</Td>
                  <Td>{arrival.reference}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </section>
  )
}
