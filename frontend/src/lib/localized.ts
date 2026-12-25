import type { Lang } from './langs'

/** Picks the value for `lang`, falling back to English, then to any language. */
export function pick<T>(value: Partial<Record<Lang, T>> | null | undefined, lang: Lang): T | undefined {
  if (!value) return undefined
  return value[lang] ?? value.en ?? Object.values(value)[0]
}
