import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, ApiError, getToken, setToken, type User } from '../lib/api'
import { AuthContext, type Auth, type SignUp } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => getToken() !== null)

  useEffect(() => {
    if (!getToken()) return
    let dead = false
    api<{ data: User }>('/auth/me')
      .then((r) => !dead && setUser(r.data))
      .catch((e: unknown) => {
        // forget the token only when the server refuses it, not when it is unreachable
        if (e instanceof ApiError && e.status === 401) setToken(null)
      })
      .finally(() => !dead && setLoading(false))
    return () => {
      dead = true
    }
  }, [])

  const enter = useCallback(async (path: string, body: object) => {
    const r = await api<{ token: string; user: User }>(path, { method: 'POST', body })
    setToken(r.token)
    setUser(r.user)
    return r.user
  }, [])

  const value = useMemo<Auth>(
    () => ({
      user,
      loading,
      login: (email, password) => enter('/auth/login', { email, password }),
      signup: (data: SignUp) => enter('/auth/register', data),
      logout: () => {
        void api('/auth/logout', { method: 'POST' }).catch(() => {})
        setToken(null)
        setUser(null)
      },
    }),
    [user, loading, enter],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
