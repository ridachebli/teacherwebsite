import { Star } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { ApiError } from '../../lib/api'
import { useLocalized } from '../../lib/useLocalized'
import { errorProps } from '../ui/errorProps'
import { Field, FormError } from '../ui/Field'

export interface ReviewDraft {
  author_name: string
  author_detail: string
  quote: string
  rating: number
}

interface Props {
  initial: ReviewDraft
  submitLabel: string
  onSave: (draft: ReviewDraft) => Promise<void>
}

/** Used by students for their own review and by the tutor for one she received elsewhere. */
export function ReviewForm({ initial, submitLabel, onSave }: Props) {
  const { t, num } = useLocalized()
  const id = useId()
  const [form, setForm] = useState(initial)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const fields = error instanceof ApiError ? error.fields : {}
  const patch = (p: Partial<ReviewDraft>) => setForm((f) => ({ ...f, ...p }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSave(form)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 text-sm font-medium">{t('reviews.rating')}</legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((k) => (
            <label key={k} className="cursor-pointer rounded-md p-1.5 text-pop-butter first:-ms-1.5 has-focus-visible:outline-2 has-focus-visible:outline-pop-butter">
              <input type="radio" name={`${id}-rating`} value={k} required checked={form.rating === k} onChange={() => patch({ rating: k })} className="sr-only" />
              <span className="sr-only">{t('reviews.outOf', { n: num(k) })}</span>
              <Star className={`size-7 transition-colors ${k <= form.rating ? 'fill-current' : 'opacity-50'}`} strokeWidth={1.5} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>
      <Field id={`${id}-name`} label={t('reviews.name')} error={fields.author_name}>
        <input id={`${id}-name`} required maxLength={80} value={form.author_name} onChange={(e) => patch({ author_name: e.target.value })} dir="auto" className="field" {...errorProps(`${id}-name`, fields.author_name)} />
      </Field>
      <Field id={`${id}-detail`} label={t('reviews.detail')} error={fields.author_detail}>
        <input id={`${id}-detail`} maxLength={80} value={form.author_detail} onChange={(e) => patch({ author_detail: e.target.value })} placeholder={t('reviews.detailPlaceholder')} dir="auto" className="field" />
      </Field>
      <Field id={`${id}-quote`} label={t('reviews.text')} error={fields.quote} className="sm:col-span-2">
        <textarea id={`${id}-quote`} required minLength={10} maxLength={600} rows={4} value={form.quote} onChange={(e) => patch({ quote: e.target.value })} dir="auto" className="field" {...errorProps(`${id}-quote`, fields.quote)} />
      </Field>
      <div className="space-y-4 sm:col-span-2">
        <FormError error={error} known={['author_name', 'author_detail', 'quote', 'rating']} />
        <button type="submit" disabled={busy} className="key border-transparent bg-ink px-6 py-2.5 text-bg">
          {busy ? t('auth.wait') : submitLabel}
        </button>
      </div>
    </form>
  )
}
