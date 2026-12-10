import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import type { Role } from '../../shared/api/proposed'
import { EmptyState } from '../../shared/ui/empty-state'
import { LoadingText } from '../../shared/ui/spinner'
import { useSession } from './session'

/**
 * Sends signed-out visitors to sign-in and brings them back to the same URL,
 * so a chosen room and dates survive sign-in. The backend still enforces access.
 */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const session = useSession()
  const location = useLocation()

  if (session.isPending) return <LoadingText>Checking your session…</LoadingText>
  if (session.isError) {
    return <EmptyState title="Sign-in is not available" className="my-10">Please try again in a moment.</EmptyState>
  }
  if (!session.data) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/sign-in?${new URLSearchParams({ next, as: role })}`} replace />
  }
  if (session.data.role !== role) {
    return (
      <EmptyState title="You do not have access to this page" headingLevel={2} className="my-10">
        {role === 'staff' ? 'This area is for hotel staff.' : 'Sign in with a guest account to book and manage stays.'}
      </EmptyState>
    )
  }
  return children
}
