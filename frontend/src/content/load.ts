import fallbackJson from './fallback.json'
import type { SiteContent } from './types'

export const fallbackContent = fallbackJson as unknown as SiteContent

export const CACHE_KEY = 'site-content.v2'

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Merges API data over the bundled fallback so a missing or partial API
 * response can never leave the page without content.
 */
export function mergeContent(base: SiteContent, incoming: unknown): SiteContent {
  if (!isObject(incoming)) return base
  const arr = <T>(v: unknown, fb: T[]): T[] => (Array.isArray(v) && v.length ? (v as T[]) : fb)

  return {
    settings: isObject(incoming.settings)
      ? ({ ...base.settings, ...incoming.settings } as SiteContent['settings'])
      : base.settings,
    subjects: arr(incoming.subjects, base.subjects),
    pricing: arr(incoming.pricing, base.pricing),
    // an empty list is a real answer here: nothing is published yet
    reviews: Array.isArray(incoming.reviews) ? incoming.reviews : (base.reviews ?? []),
    faqs: arr(incoming.faqs, base.faqs),
  }
}

export function readCache(): unknown {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeCache(data: unknown) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {
    /* quota or blocked */
  }
}

/** Fetches /api/v1/content. Render's free tier can take ~50 s to wake up. */
export async function fetchContent(apiUrl: string, signal: AbortSignal): Promise<unknown> {
  const res = await fetch(`${apiUrl.replace(/\/+$/, '')}/api/v1/content`, {
    cache: 'no-store', // a review shows as soon as it is published
    headers: { Accept: 'application/json' },
    signal,
  })
  if (!res.ok) throw new Error(`Content API responded ${res.status}`)
  return res.json()
}
