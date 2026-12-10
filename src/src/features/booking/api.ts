import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../../shared/api/client'
import type { Booking, CreateBookingRequest } from '../../shared/api/proposed'
import { bookingsKey } from '../account/bookings'

/**
 * PROPOSED endpoint: POST /api/bookings with an Idempotency-Key header.
 * The same key is sent for retries of one attempt; a changed attempt gets a new key.
 */
export function useCreateBooking() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ request, idempotencyKey }: { request: CreateBookingRequest; idempotencyKey: string }) =>
      apiFetch<Booking>('/api/bookings', {
        method: 'POST',
        body: request,
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
    onSuccess: (booking) => {
      client.setQueryData([...bookingsKey, booking.reference], booking)
      client.invalidateQueries({ queryKey: bookingsKey })
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
}

/** One key per booking attempt: it changes only when what is being booked changes. */
export function attemptKey(request: CreateBookingRequest): string {
  return `${request.roomTypeId}|${request.checkIn}|${request.checkOut}|${request.guests}|${request.expectedTotal}`
}

export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}
