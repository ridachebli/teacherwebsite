import type { Category } from '../content/types'

const address = (import.meta.env.VITE_API_URL as string | undefined)?.trim()
/** Where the API answers: "" is the same address as the pages, undefined means there is no API. */
export const API_URL = address ? address.replace(/\/+$/, '') : undefined
const TOKEN_KEY = 'token'

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  is_admin: boolean
  created_at: string
  sessions_count?: number
  pending_count?: number
}

export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled'

/** date and time are what the tutor's clock shows. */
export interface Booking {
  id: number
  user_id: number | null
  student_name: string
  student_phone: string | null
  subjects: Category[]
  level: string | null
  format: string | null
  date: string
  time: string
  starts_at: string
  duration: number
  status: BookingStatus
  source: 'website' | 'manual'
  note: string | null
  admin_note?: string | null
}

export interface Review {
  id: number
  user_id: number | null
  author_name: string
  author_detail: string | null
  quote: string
  rating: number
  status: 'pending' | 'published' | 'hidden'
  /** Invented, for testing. The live site never shows it. */
  is_sample: boolean
  created_at: string
}

export interface Overview {
  today: Booking[]
  next: Booking | null
  counts: { pending: number; reviews: number; students: number; week_sessions: number; week_minutes: number }
  weeks: { monday: string; sessions: number }[]
}

/** fields: input name to error code. Codes are translated under "errors". */
export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  constructor(status: number, fields: Record<string, string> = {}) {
    super(`API error ${status}`)
    this.status = status
    this.fields = fields
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage blocked: signed in until the page is closed */
  }
}

export async function api<T>(path: string, { method = 'GET', body }: { method?: string; body?: unknown } = {}): Promise<T> {
  if (API_URL === undefined) throw new ApiError(0)
  const token = getToken()
  let res: Response
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(70_000), // a sleeping free server needs about 50 s
    })
  } catch {
    throw new ApiError(0)
  }
  if (res.status === 204) return undefined as T
  const data = (await res.json().catch(() => ({}))) as { errors?: Record<string, string[]> }
  if (!res.ok) {
    throw new ApiError(res.status, Object.fromEntries(Object.entries(data.errors ?? {}).map(([k, v]) => [k, v[0]])))
  }
  return data as T
}
