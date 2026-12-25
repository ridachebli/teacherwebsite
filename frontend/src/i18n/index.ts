import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import fr from './locales/fr.json'
import ar from './locales/ar.json'
import { LANGS, isLang, type Lang } from '../lib/langs'

const STORAGE_KEY = 'lang'

function initialLang(): Lang {
  // A shareable ?lang=ar|fr|en link wins over the saved choice
  const fromUrl = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('lang') : null
  if (isLang(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {
    /* storage blocked */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'en'
  return isLang(nav) ? nav : 'en'
}

/** Sets <html lang/dir> and remembers the choice. */
export function applyLang(lang: string) {
  const code: Lang = isLang(lang) ? lang : 'en'
  const meta = LANGS.find((l) => l.code === code)!
  document.documentElement.lang = code
  document.documentElement.dir = meta.dir
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* storage blocked */
  }
}

i18n.on('languageChanged', applyLang)

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fr: { translation: fr }, ar: { translation: ar } },
  lng: initialLang(),
  fallbackLng: 'en',
  supportedLngs: LANGS.map((l) => l.code),
  interpolation: { escapeValue: false }, // React already escapes
  returnNull: false,
})

applyLang(i18n.language)

export default i18n
