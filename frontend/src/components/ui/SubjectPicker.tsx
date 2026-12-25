import { Check } from 'lucide-react'
import { useId } from 'react'
import { CATEGORIES, type Category } from '../../content/types'
import { useLocalized } from '../../lib/useLocalized'

interface Props {
  value: Category[]
  onChange: (value: Category[]) => void
  error?: string
  className?: string
}

/** Math, physics, computer science: any combination of them. */
export function SubjectPicker({ value, onChange, error, className = '' }: Props) {
  const { t } = useLocalized()
  const id = useId()
  return (
    <fieldset className={className} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 text-sm font-medium">
        {t('contact.subject')} <span className="font-normal text-muted">{t('contact.subjectHint')}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const on = value.includes(cat)
          return (
            <label
              key={cat}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pop-butter ${on ? 'border-ink bg-ink text-bg' : `bg-surface hover:border-muted ${error ? 'border-bad' : 'border-line'}`}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                aria-invalid={error ? true : undefined}
                // always in the same order, whichever was picked first
                onChange={() => onChange(CATEGORIES.filter((c) => (c === cat ? !on : value.includes(c))))}
              />
              <span aria-hidden="true" className={`grid size-4 place-items-center rounded-sm border ${on ? 'border-bg' : 'border-muted'}`}>
                {on && <Check className="size-3" strokeWidth={3} />}
              </span>
              {t(`common.${cat}`)}
            </label>
          )
        })}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-bad">
          {t(`errors.${error}`, { defaultValue: t('errors.invalid') })}
        </p>
      )}
    </fieldset>
  )
}
