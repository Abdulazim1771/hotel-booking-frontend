import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../../shared/api/client'
import type { components } from '../../shared/api/schema'
import type { IsoDate } from '../../shared/lib/dates'

export type Arrival = components['schemas']['Arrival']
export type RoomRate = components['schemas']['RoomRate']

export function useArrivals(date: IsoDate) {
  return useQuery({
    queryKey: ['staff', 'arrivals', date],
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/staff/arrivals', { params: { query: { date } }, signal })),
  })
}

export function useRates() {
  return useQuery({
    queryKey: ['staff', 'rates'],
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/staff/rates', { signal })),
  })
}

export function useSaveRates() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (rates: { roomTypeId: string; nightlyRate: number }[]) =>
      Promise.all(rates.map(async ({ roomTypeId, nightlyRate }) =>
        unwrap(await api.PUT('/api/staff/rates/{roomTypeId}', {
          params: { path: { roomTypeId } },
          body: { nightlyRate },
        })))),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['staff', 'rates'] })
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
}
