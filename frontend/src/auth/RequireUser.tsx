import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context'

/** The API checks every call again; this only decides what to show. */
export function RequireUser({ admin = false, children }: { admin?: boolean; children: ReactNode }) {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()
  if (loading) return <div className="min-h-svh" aria-busy="true" />
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />
  if (user.is_admin !== admin) return <Navigate to={user.is_admin ? '/admin' : '/account'} replace />
  return children
}
