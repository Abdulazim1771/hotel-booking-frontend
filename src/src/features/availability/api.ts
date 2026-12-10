import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api, unwrap } from '../../shared/api/client'
import type { components } from '../../shared/api/schema'
import type { StaySearch } from './search'

export type AvailabilityResponse = components['schemas']['AvailabilityResponse']
export type RoomAvailability = components['schemas']['RoomAvailability']

export const availabilityKey = (search: StaySearch) => ['availability', search.checkIn, search.checkOut, search.guests] as const

export async function fetchAvailability(search: StaySearch, signal?: AbortSignal): Promise<AvailabilityResponse> {
  return unwrap(await api.GET('/api/availability', { params: { query: search }, signal }))
}

/** Live availability. Keeps the previous results on screen while a new search loads. */
export function useAvailability(search: StaySearch | null) {
  return useQuery({
    queryKey: search ? availabilityKey(search) : ['availability', 'none'],
    queryFn: ({ signal }) => fetchAvailability(search!, signal),
    enabled: search !== null,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}
