import type { Lang } from '../lib/langs'

/** Translatable text: { en, fr, ar } */
export type LText = Partial<Record<Lang, string>>
/** Translatable list: { en: [...], fr: [...], ar: [...] } */
export type LList = Partial<Record<Lang, string[]>>

export interface Settings {
  tutor_name: string
  /** Optional photo URL, e.g. "/photo.jpg" in frontend/public. Falls back to an illustration. */
  photo?: string
  brand: LText
  title: LText
  headline: LText
  tagline: LText
  intro: LText
  bio: LList
  education: { title: LText; place?: LText; year?: string }[]
  stats: { value: number; suffix?: string; label: LText }[]
  philosophy: LText
  approach: { icon: string; title: LText; text: LText }[]
  levels: { slug: string; name: LText }[]
  formats: { slug: string; icon: string; name: LText; text: LText }[]
  contact: {
    whatsapp: string
    /** link: a payment link made in the Whish app. Without it the number is copied. */
    whish?: { number: string; link?: string }
    email: string
    phone: string
    timezone: string
    city: LText
    area: LText
    hours: LText
  }
  /** The special offer on the home and pricing pages. active: false hides it. */
  offer?: { active: boolean; name: LText; price: number; currency: string }
  policies: { cancellation: LText; payment_methods: LList }
}

export type Category = 'math' | 'physics' | 'cs'
export const CATEGORIES: Category[] = ['math', 'physics', 'cs']

export interface Subject {
  slug: string
  category: Category
  icon: string | null
  name: LText
  description: LText
  topics: LList
}

export interface PricingPlan {
  slug: string
  name: LText
  price: number
  currency: string
  sessions: number
  duration_minutes: number
  features: LList
  highlighted: boolean
}

/** Written by a student, shown in the language it was written in. */
export interface PublicReview {
  id: number
  author_name: string
  author_detail: string | null
  quote: string
  rating: number
}

export interface Faq {
  slug: string
  question: LText
  answer: LText
}

export interface SiteContent {
  settings: Settings
  subjects: Subject[]
  pricing: PricingPlan[]
  reviews: PublicReview[]
  faqs: Faq[]
}

export type ContentSource = 'fallback' | 'cache' | 'api'
