import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, unwrap } from '../../shared/api/client'
import { isApiError } from '../../shared/api/errors'
import type { components } from '../../shared/api/schema'

export type Role = 'guest' | 'staff'
export type Session = components['schemas']['SessionResponse']
export type SignInRequest = components['schemas']['SignInRequest']

export const sessionKey = ['session'] as const

/** Current session, or null when signed out. GET /api/auth/session answers 401 when signed out. */
export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: async ({ signal }): Promise<Session | null> => {
      try {
        return unwrap(await api.GET('/api/auth/session', { signal }))
      } catch (error) {
        if (isApiError(error) && error.kind === 'unauthorized') return null
        throw error
      }
    },
    staleTime: 60_000,
    retry: false,
  })
}

/** Email and password sign-in. The backend sets an HttpOnly session cookie. */
export function useSignIn() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (body: SignInRequest) => unwrap(await api.POST('/api/auth/sign-in', { body })),
    onSuccess: (session) => {
      client.removeQueries({ queryKey: ['bookings'] })
      client.removeQueries({ queryKey: ['staff'] })
      client.setQueryData(sessionKey, session)
    },
  })
}

export function useSignOut() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      unwrap(await api.POST('/api/auth/sign-out'))
    },
    onSuccess: () => {
      client.setQueryData(sessionKey, null)
      client.removeQueries({ queryKey: ['bookings'] })
      client.removeQueries({ queryKey: ['staff'] })
    },
  })
}
