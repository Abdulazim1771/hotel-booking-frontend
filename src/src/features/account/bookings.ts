import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../../shared/api/client'
import type { Booking } from '../../shared/api/proposed'

/** PROPOSED endpoints: GET /api/bookings, GET /api/bookings/{reference}, POST /api/bookings/{reference}/cancel. */
export const bookingsKey = ['bookings'] as const

export function useMyBookings() {
  return useQuery({ queryKey: bookingsKey, queryFn: () => apiFetch<Booking[]>('/api/bookings') })
}

export function useBooking(reference: string) {
  return useQuery({
    queryKey: [...bookingsKey, reference],
    queryFn: () => apiFetch<Booking>(`/api/bookings/${encodeURIComponent(reference)}`),
  })
}

export function useCancelBooking() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (reference: string) =>
      apiFetch<Booking>(`/api/bookings/${encodeURIComponent(reference)}/cancel`, { method: 'POST' }),
    onSuccess: (booking) => {
      client.setQueryData<Booking[]>(bookingsKey, (list) =>
        list?.map((item) => (item.reference === booking.reference ? booking : item)))
      client.setQueryData([...bookingsKey, booking.reference], booking)
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
}
