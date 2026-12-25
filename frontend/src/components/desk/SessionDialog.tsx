import { X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { api, ApiError, type Booking, type BookingStatus, type User } from '../../lib/api'
import { useLocalized } from '../../lib/useLocalized'
import { errorProps } from '../ui/errorProps'
import { Field, FormError } from '../ui/Field'
import { LessonFields } from './LessonFields'

interface Props {
  /** An existing booking, or just a slot for a new session. */
  booking: Booking | { date: string; time: string }
  students: User[]
  onClose: () => void
  onSaved: () => void
}

/** Add a session by hand, or change, accept, decline or cancel one. */
export function SessionDialog({ booking, students, onClose, onSaved }: Props) {
  const { t } = useLocalized()
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const old = 'id' in booking ? booking : null
  const [form, setForm] = useState({
    user_id: old?.user_id ? String(old.user_id) : '',
    student_name: old?.student_name ?? '',
    student_phone: old?.student_phone ?? '',
    subjects: old?.subjects ?? [],
    level: old?.level ?? '',
    format: old?.format ?? '',
    date: booking.date,
    time: booking.time,
    duration: String(old?.duration ?? 60),
    admin_note: old?.admin_note ?? '',
  })
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const fields = error instanceof ApiError ? error.fields : {}
  const patch = (p: Partial<typeof form>) => setForm((f) => ({ ...f, ...p }))

  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
  }, [])

  const save = async (body: object) => {
    setBusy(true)
    setError(null)
    try {
      await api(old ? `/admin/bookings/${old.id}` : '/admin/bookings', { method: old ? 'PATCH' : 'POST', body })
      onSaved()
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void save({ ...form, user_id: form.user_id ? Number(form.user_id) : null, duration: Number(form.duration), ...(old?.status === 'pending' && { status: 'confirmed' }) })
  }
  const answer = (status: BookingStatus) => void save({ status })

  const durations = [...new Set([30, 45, 60, 90, 120, Number(form.duration)])].sort((a, b) => a - b)
  const title = !old ? 'desk.add' : old.status === 'pending' ? 'desk.requestTitle' : 'desk.sessionTitle'

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby={`${id}-title`}
      className="m-auto max-h-[92svh] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-line bg-bg p-0 text-ink backdrop:bg-black/50"
    >
      <form onSubmit={submit} className="p-6 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 id={`${id}-title`} className="text-2xl">
            {t(title)}
          </h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label={t('desk.close')} className="grid size-9 place-items-center rounded-lg hover:bg-surface-2">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {old?.note && (
          <blockquote className="mb-5 rounded-lg bg-surface-2 px-4 py-3" dir="auto">
            {old.note}
          </blockquote>
        )}
        <div className="grid grid-cols-2 gap-4">
          {!old && students.length > 0 && (
            <Field id={`${id}-user`} label={t('desk.account')} className="col-span-2">
              <select
                id={`${id}-user`}
                value={form.user_id}
                onChange={(e) => {
                  const u = students.find((x) => String(x.id) === e.target.value)
                  patch(u ? { user_id: String(u.id), student_name: u.name, student_phone: u.phone ?? '' } : { user_id: '' })
                }}
                className="field"
              >
                <option value="">{t('desk.noAccount')}</option>
                {students.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field id={`${id}-name`} label={t('desk.student')} error={fields.student_name} className="max-sm:col-span-2">
            <input id={`${id}-name`} required maxLength={80} value={form.student_name} onChange={(e) => patch({ student_name: e.target.value })} dir="auto" className="field" {...errorProps(`${id}-name`, fields.student_name)} />
          </Field>
          <Field id={`${id}-phone`} label={t('auth.phone')} error={fields.student_phone} className="max-sm:col-span-2">
            <input id={`${id}-phone`} type="tel" maxLength={32} value={form.student_phone} onChange={(e) => patch({ student_phone: e.target.value })} dir="ltr" className="field" />
          </Field>
          <LessonFields id={id} value={form} onChange={patch} errors={fields} durations={durations} />
          <Field id={`${id}-memo`} label={t('desk.memo')} className="col-span-2">
            <textarea id={`${id}-memo`} rows={2} maxLength={1000} value={form.admin_note} onChange={(e) => patch({ admin_note: e.target.value })} dir="auto" className="field" />
          </Field>
        </div>
        <div className="sticky bottom-0 -mx-6 mt-5 -mb-6 space-y-4 border-t border-line bg-bg px-6 py-4 sm:-mx-7 sm:-mb-7 sm:px-7">
          <FormError error={error} known={['student_name', 'student_phone', 'subjects', 'date', 'time', 'duration']} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="key flex-1 border-transparent bg-ink px-5 py-2.5 whitespace-nowrap text-bg">
              {t(old?.status === 'pending' ? 'desk.accept' : old ? 'desk.save' : 'desk.addToCalendar')}
            </button>
            {old && (
              <button type="button" disabled={busy} onClick={() => answer(old.status === 'pending' ? 'declined' : 'cancelled')} className="key px-5 py-2.5 whitespace-nowrap text-bad">
                {t(old.status === 'pending' ? 'desk.decline' : 'desk.cancelSession')}
              </button>
            )}
          </div>
        </div>
      </form>
    </dialog>
  )
}
