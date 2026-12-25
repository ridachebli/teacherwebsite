import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../../lib/api'

export function Field({ id, label, error, className = '', children }: { id: string; label: string; error?: string; className?: string; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-bad">
          {t(`errors.${error}`, { defaultValue: t('errors.invalid') })}
        </p>
      )}
    </div>
  )
}

/** Why the whole form failed, when no single field explains it. */
export function FormError({ error, known }: { error: unknown; known: string[] }) {
  const { t } = useTranslation()
  if (!error) return null
  const e = error instanceof ApiError ? error : null
  if (e && Object.keys(e.fields).some((k) => known.includes(k))) return null
  const key = e?.status === 0 ? 'offline' : e?.status === 429 ? 'slow_down' : 'unknown'
  return (
    <p role="alert" className="rounded-lg border border-bad/40 px-3.5 py-2.5 text-sm text-bad">
      {t(`errors.${key}`)}
    </p>
  )
}
