export type Lang = 'en' | 'fr' | 'ar'

/** What a first-time visitor sees, whatever their browser's language. Keep in step with index.html. */
export const DEFAULT_LANG: Lang = 'ar'

export const LANGS: { code: Lang; short: string; name: string; dir: 'ltr' | 'rtl'; locale: string }[] = [
  { code: 'en', short: 'EN', name: 'English', dir: 'ltr', locale: 'en-US' },
  { code: 'fr', short: 'FR', name: 'Français', dir: 'ltr', locale: 'fr-FR' },
  // Latin digits are the everyday choice in Lebanon; switch to 'ar-LB' for Arabic-Indic digits.
  { code: 'ar', short: 'ع', name: 'العربية', dir: 'rtl', locale: 'ar-LB-u-nu-latn' },
]

export function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'fr' || value === 'ar'
}

export function localeOf(lang: Lang): string {
  return LANGS.find((l) => l.code === lang)?.locale ?? 'en-US'
}
