import { createContext, useContext } from 'react'
import { fallbackContent } from './load'
import type { ContentSource, SiteContent } from './types'

export const ContentContext = createContext<{ content: SiteContent; source: ContentSource }>({
  content: fallbackContent,
  source: 'fallback',
})

export function useContent() {
  return useContext(ContentContext)
}
