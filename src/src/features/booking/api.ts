import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../../shared/api/client'
import type { components } from '../../shared/api/schema'
import { bookingsKey } from '../account/bookings'

export type CreateBookingRequest = components['schemas']['ConfirmBookingRequest']

/**
 * POST /api/bookings with an Idempotency-Key header.
 * The same key is sent for retries of one attempt; a changed attempt gets a new key.
 */
export function useCreateBooking() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ request, idempotencyKey }: { request: CreateBookingRequest; idempotencyKey: string }) =>
      unwrap(await api.POST('/api/bookings', {
        body: request,
        params: { header: { 'Idempotency-Key': idempotencyKey } },
      })),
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
