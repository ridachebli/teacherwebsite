import { useContent } from '../../content/context'
import type { Category } from '../../content/types'
import { useLocalized } from '../../lib/useLocalized'
import { errorProps } from '../ui/errorProps'
import { Field } from '../ui/Field'
import { SubjectPicker } from '../ui/SubjectPicker'

export interface Lesson {
  subjects: Category[]
  level: string
  format: string
  date: string
  time: string
  duration: string
}

type TextKey = Exclude<keyof Lesson, 'subjects'>

interface Props {
  id: string
  value: Lesson
  onChange: (patch: Partial<Lesson>) => void
  errors: Record<string, string>
  durations: number[]
  minDate?: string
}

/** The part both forms share: what, when and how. Times are on the tutor's clock. */
export function LessonFields({ id, value, onChange, errors, durations, minDate }: Props) {
  const { content } = useContent()
  const { t, p, num } = useLocalized()
  const s = content.settings
  const bind = (key: TextKey) => ({
    id: `${id}-${key}`,
    value: value[key],
    onChange: (e: { target: { value: string } }) => onChange({ [key]: e.target.value }),
    className: 'field',
    ...errorProps(`${id}-${key}`, errors[key]),
  })
  const field = (key: TextKey, label: string) => ({ id: `${id}-${key}`, label, error: errors[key] })

  return (
    <>
      <SubjectPicker value={value.subjects} onChange={(subjects) => onChange({ subjects })} error={errors.subjects} className="col-span-2" />
      <Field {...field('date', t('booking.date'))}>
        <input type="date" required min={minDate} {...bind('date')} />
      </Field>
      <Field {...field('time', t('booking.time'))}>
        <input type="time" required step={300} {...bind('time')} />
      </Field>
      <Field {...field('duration', t('booking.duration'))}>
        <select {...bind('duration')}>
          {durations.map((d) => (
            <option key={d} value={d}>
              {t('booking.minutes', { n: num(d) })}
            </option>
          ))}
        </select>
      </Field>
      <Field {...field('format', t('contact.format'))}>
        <select {...bind('format')}>
          <option value="">{t('contact.any')}</option>
          {s.formats.map((x) => (
            <option key={x.slug} value={x.slug}>
              {p(x.name)}
            </option>
          ))}
        </select>
      </Field>
      <Field {...field('level', t('contact.level'))} className="col-span-2">
        <select {...bind('level')}>
          <option value="">{t('contact.any')}</option>
          {s.levels.map((x) => (
            <option key={x.slug} value={x.slug}>
              {p(x.name)}
            </option>
          ))}
        </select>
      </Field>
    </>
  )
}
