import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../../shared/api/client'
import type { Arrival, RoomRate } from '../../shared/api/proposed'
import type { IsoDate } from '../../shared/lib/dates'

/** PROPOSED endpoints: GET /api/staff/arrivals?date=, GET /api/staff/rates, PUT /api/staff/rates/{roomTypeId}. */
export function useArrivals(date: IsoDate) {
  return useQuery({
    queryKey: ['staff', 'arrivals', date],
    queryFn: () => apiFetch<Arrival[]>(`/api/staff/arrivals?${new URLSearchParams({ date })}`),
  })
}

export function useRates() {
  return useQuery({ queryKey: ['staff', 'rates'], queryFn: () => apiFetch<RoomRate[]>('/api/staff/rates') })
}

export function useSaveRates() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (rates: { roomTypeId: string; nightlyRate: number }[]) =>
      Promise.all(rates.map((rate) =>
        apiFetch<RoomRate>(`/api/staff/rates/${encodeURIComponent(rate.roomTypeId)}`, {
          method: 'PUT',
          body: { nightlyRate: rate.nightlyRate },
        }))),
    onSuccess: (saved) => {
      client.setQueryData(['staff', 'rates'], saved)
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
}
