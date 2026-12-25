import { Check, Copy, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { api, type User } from '../../lib/api'
import { useLocalized } from '../../lib/useLocalized'

/** Makes a one-hour password link that the tutor can send to a student herself. */
export function ResetLink({ student }: { student: User }) {
  const { t } = useLocalized()
  const [url, setUrl] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'copied' | 'failed'>('idle')

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('idle') // no clipboard access: the link stays visible to copy by hand
    }
  }
  const make = async () => {
    setState('busy')
    try {
      const r = await api<{ url: string }>(`/admin/users/${student.id}/reset-link`, { method: 'POST' })
      setUrl(r.url)
      await copy(r.url)
    } catch {
      setState('failed')
    }
  }

  if (!url) {
    return (
      <div>
        <button type="button" disabled={state === 'busy'} onClick={() => void make()} aria-label={`${t('reset.makeLink')}: ${student.name}`} className="key h-9 px-3 text-sm whitespace-nowrap">
          <KeyRound className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {t('reset.makeLink')}
        </button>
        {state === 'failed' && (
          <p role="alert" className="mt-1 text-sm text-bad">
            {t('errors.unknown')}
          </p>
        )}
      </div>
    )
  }
  return (
    <div className="w-60">
      <div className="flex gap-1.5">
        <input readOnly value={url} dir="ltr" aria-label={t('reset.makeLink')} onFocus={(e) => e.target.select()} className="field min-w-0 flex-1 px-2.5 py-1.5 text-sm" />
        <button type="button" onClick={() => void copy(url)} aria-label={t('reset.copy')} title={t('reset.copy')} className="key size-9 shrink-0">
          {state === 'copied' ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        </button>
      </div>
      <p role="status" className="mt-1 text-sm text-muted">
        {t(state === 'copied' ? 'reset.copied' : 'reset.copyHint')}
      </p>
    </div>
  )
}
