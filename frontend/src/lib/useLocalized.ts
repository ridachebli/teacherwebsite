import { useTranslation } from 'react-i18next'
import { isLang, localeOf, type Lang } from './langs'
import { pick } from './localized'

/** Current language plus helpers for translatable content objects. */
export function useLocalized() {
  const { t, i18n } = useTranslation()
  const lang: Lang = isLang(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en'
  const locale = localeOf(lang)

  return {
    t,
    lang,
    locale,
    /** Text for the current language. */
    p: (value: Partial<Record<Lang, string>> | undefined) => pick(value, lang) ?? '',
    /** List for the current language. */
    pl: (value: Partial<Record<Lang, string[]>> | undefined) => pick(value, lang) ?? [],
    /** "Mathematics and Physics" */
    list: (items: string[]) => new Intl.ListFormat(lang).format(items),
    /** Locale-aware number. */
    num: (n: number, opts?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, opts).format(n),
    money: (n: number, currency: string) =>
      new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n),
  }
}
