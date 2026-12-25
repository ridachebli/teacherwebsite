import { createContext, useContext } from 'react'
import type { User } from '../lib/api'

export interface SignUp {
  name: string
  email: string
  phone: string
  password: string
}

export interface Auth {
  user: User | null
  /** True while a saved sign-in is being checked. */
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  signup: (data: SignUp) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<Auth>({
  user: null,
  loading: false,
  login: () => Promise.reject(new Error('no provider')),
  signup: () => Promise.reject(new Error('no provider')),
  logout: () => {},
})

export const useAuth = () => useContext(AuthContext)
