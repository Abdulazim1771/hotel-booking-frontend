import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../../shared/api/client'
import type { components } from '../../shared/api/schema'

export type Booking = components['schemas']['Booking']

export const bookingsKey = ['bookings'] as const

export function useMyBookings() {
  return useQuery({
    queryKey: bookingsKey,
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/bookings', { signal })),
  })
}

export function useBooking(reference: string) {
  return useQuery({
    queryKey: [...bookingsKey, reference],
    queryFn: async ({ signal }) =>
      unwrap(await api.GET('/api/bookings/{reference}', { params: { path: { reference } }, signal })),
  })
}

export function useCancelBooking() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (reference: string) =>
      unwrap(await api.POST('/api/bookings/{reference}/cancel', { params: { path: { reference } } })),
    onSuccess: (booking) => {
      client.setQueryData<Booking[]>(bookingsKey, (list) =>
        list?.map((item) => (item.reference === booking.reference ? booking : item)))
      client.setQueryData([...bookingsKey, booking.reference], booking)
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
}
