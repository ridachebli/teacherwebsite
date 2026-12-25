import { useEffect, useState, type ReactNode } from 'react'
import { API_URL } from '../lib/api'
import { ContentContext } from './context'
import { fallbackContent, fetchContent, mergeContent, readCache, writeCache } from './load'
import type { ContentSource, SiteContent } from './types'

/**
 * Renders the bundled content immediately, then swaps in fresh API content.
 * If the API is asleep or down, visitors never notice.
 */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ content: SiteContent; source: ContentSource }>(() => {
    const cached = readCache()
    return cached
      ? { content: mergeContent(fallbackContent, cached), source: 'cache' }
      : { content: fallbackContent, source: 'fallback' }
  })

  useEffect(() => {
    if (API_URL === undefined) return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 60_000)

    fetchContent(API_URL, controller.signal)
      .then((data) => {
        writeCache(data)
        setState({ content: mergeContent(fallbackContent, data), source: 'api' })
      })
      .catch(() => {
        /* keep fallback/cached content */
      })
      .finally(() => clearTimeout(timer))

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  return <ContentContext.Provider value={state}>{children}</ContentContext.Provider>
}
