import { useContent } from '../content/context'
import { useLocalized } from './useLocalized'

/** Brand name for page titles, in the current language. */
export function useBrand() {
  const { content } = useContent()
  const { p } = useLocalized()
  return p(content.settings.brand)
}
