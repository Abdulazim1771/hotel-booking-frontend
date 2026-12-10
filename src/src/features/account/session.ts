import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../../shared/api/client'
import { isApiError } from '../../shared/api/errors'
import type { Role, Session } from '../../shared/api/proposed'

export const sessionKey = ['session'] as const

/** Current session, or null when signed out. PROPOSED endpoint: GET /api/auth/session. */
export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: async (): Promise<Session | null> => {
      try {
        return await apiFetch<Session>('/api/auth/session')
      } catch (error) {
        if (isApiError(error) && error.kind === 'unauthorized') return null
        throw error
      }
    },
    staleTime: 60_000,
    retry: false,
  })
}

/** Demo sign-in. PROPOSED endpoint: POST /api/auth/sign-in. Real sign-in waits for backend phase 4. */
export function useSignIn() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (role: Role) => apiFetch<Session>('/api/auth/sign-in', { method: 'POST', body: { role } }),
    onSuccess: (session) => client.setQueryData(sessionKey, session),
  })
}

export function useSignOut() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => apiFetch<void>('/api/auth/sign-out', { method: 'POST' }),
    onSuccess: () => {
      client.setQueryData(sessionKey, null)
      client.removeQueries({ queryKey: ['bookings'] })
      client.removeQueries({ queryKey: ['staff'] })
    },
  })
}
