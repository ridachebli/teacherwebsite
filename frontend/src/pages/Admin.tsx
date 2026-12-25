import { CalendarDays, Inbox, LayoutDashboard, LogOut, MessageSquareQuote, Plus, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { Overview } from '../components/desk/Overview'
import { ResetLink } from '../components/desk/ResetLink'
import { ReviewsDesk } from '../components/desk/ReviewsDesk'
import { SessionDialog } from '../components/desk/SessionDialog'
import { useBookingText } from '../components/desk/useBookingText'
import { WeekCalendar } from '../components/desk/WeekCalendar'
import { WhatsAppIcon } from '../components/layout/WhatsAppIcon'
import { Seo } from '../components/ui/Seo'
import { useContent } from '../content/context'
import { api, ApiError, type Booking, type Overview as OverviewData, type Review, type User } from '../lib/api'
import { addDays, formatDay, mondayOf, todayIn } from '../lib/dates'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'
import { buildWhatsAppLink } from '../lib/whatsapp'

const TABS = ['overview', 'calendar', 'requests', 'students', 'reviews'] as const
type Tab = (typeof TABS)[number]
const ICONS = { overview: LayoutDashboard, calendar: CalendarDays, requests: Inbox, students: Users, reviews: MessageSquareQuote }

/** Lebanese numbers are often written without the country code: 03 123 456. */
const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('961') || phone.trim().startsWith('+') ? digits : `961${digits.replace(/^0/, '')}`
}

/** The tutor's desk: what is next, calendar, requests, students, reviews. */
export default function Admin() {
  const { t, num, locale } = useLocalized()
  const { logout } = useAuth()
  const { content } = useContent()
  const brand = useBrand()
  const today = todayIn(content.settings.contact.timezone)
  const [params, setParams] = useSearchParams()
  const tab: Tab = TABS.find((x) => x === params.get('tab')) ?? 'overview'
  const [monday, setMonday] = useState(() => mondayOf(today))
  const [week, setWeek] = useState<{ monday: string; list: Booking[] } | null>(null)
  const [requests, setRequests] = useState<Booking[] | null>(null)
  const [students, setStudents] = useState<User[] | null>(null)
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [failed, setFailed] = useState(false)
  const [editing, setEditing] = useState<Booking | { date: string; time: string } | null>(null)

  const load = useCallback(() => {
    Promise.all([
      api<{ data: Booking[] }>(`/admin/bookings?from=${monday}&to=${addDays(monday, 6)}`).then((r) => setWeek({ monday, list: r.data })),
      api<{ data: Booking[] }>('/admin/requests').then((r) => setRequests(r.data)),
      api<{ data: User[] }>('/admin/users').then((r) => setStudents(r.data)),
      api<{ data: Review[] }>('/admin/reviews').then((r) => setReviews(r.data)),
      api<OverviewData>('/admin/overview').then(setOverview),
    ])
      .then(() => setFailed(false))
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 401) logout()
        else setFailed(true)
      })
  }, [monday, logout])

  // fresh on open, on return to the tab, and once a minute
  useEffect(() => {
    load()
    const id = setInterval(() => load(), 60_000)
    window.addEventListener('focus', load)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', load)
    }
  }, [load])

  const open = (x: Tab) => setParams(x === 'overview' ? {} : { tab: x }, { replace: true })

  return (
    <>
      {/* the count shows in the browser tab while she works elsewhere */}
      <Seo title={`${requests?.length ? `(${num(requests.length)}) ` : ''}${t('account.desk')}`} brand={brand} />
      <div className="wrap grid min-h-svh grid-cols-[minmax(0,1fr)] content-start gap-x-14 pt-20 pb-24 lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:pt-28">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div role="tablist" aria-label={t('account.desk')} className="-mx-2 grid grid-cols-5 gap-1 lg:mx-0 lg:flex lg:flex-col">
            {TABS.map((x) => {
              const TabIcon = ICONS[x]
              const waiting = x === 'requests' ? requests?.length : x === 'reviews' ? overview?.counts.reviews : 0
              return (
                <button key={x} type="button" role="tab" id={`tab-${x}`} aria-controls="desk-panel" aria-selected={x === tab} onClick={() => open(x)} className={`relative flex min-w-0 flex-col items-center gap-1.5 rounded-lg px-1 py-2.5 text-center text-xs leading-tight font-medium transition-colors lg:flex-row lg:gap-3 lg:px-3.5 lg:text-start lg:text-base ${x === tab ? 'bg-ink text-bg' : 'text-muted hover:bg-surface-2 hover:text-ink'}`}>
                  <TabIcon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                  {t(`desk.${x}`)}
                  {!!waiting && <span className="absolute end-1.5 top-1 grid h-5 lg:static lg:ms-auto min-w-5 place-items-center rounded-full bg-pop-butter px-1.5 text-xs text-[#15241f] tabular-nums">{num(waiting)}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" onClick={logout} className="mt-6 hidden w-full items-center gap-3 border-t border-line px-3.5 pt-6 text-muted hover:text-ink lg:flex">
            <LogOut className="size-5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            {t('auth.logout')}
          </button>
        </aside>

        <section role="tabpanel" id="desk-panel" aria-labelledby={`tab-${tab}`} className="mt-6 min-w-0 lg:mt-0">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl">{tab === 'overview' ? formatDay(today, locale, { weekday: 'long', day: 'numeric', month: 'long' }) : t(`desk.${tab}`)}</h1>
            <button type="button" onClick={() => setEditing({ date: today, time: '16:00' })} className="key h-11 border-transparent bg-ink px-5 text-bg">
              <Plus className="size-4" aria-hidden="true" />
              {t('desk.add')}
            </button>
          </div>

        {failed && (
          <p role="alert" className="mb-6 rounded-lg border border-bad/40 px-4 py-3 text-bad">
            {t('errors.offline')}{' '}
            <button type="button" onClick={load} className="font-medium underline underline-offset-4">
              {t('errors.retry')}
            </button>
          </p>
        )}

        {tab === 'overview' && (overview ? <Overview data={overview} today={today} onOpen={setEditing} onTab={open} /> : <Skeleton />)}
        {tab === 'calendar' && (
          <WeekCalendar
            monday={monday}
            today={today}
            bookings={week?.monday === monday ? week.list : null}
            onWeek={setMonday}
            onToday={() => setMonday(mondayOf(today))}
            onPick={setEditing}
            onEmpty={(date, time) => setEditing({ date, time })}
          />
        )}
        {tab === 'requests' && <Requests list={requests} onOpen={setEditing} onDone={load} />}
        {tab === 'students' && <Students list={students} />}
        {tab === 'reviews' && (reviews ? <ReviewsDesk list={reviews} onChange={load} /> : <Skeleton />)}
          <button type="button" onClick={logout} className="key mt-14 h-10 px-4 text-sm lg:hidden">
            {t('auth.logout')}
          </button>
        </section>
      </div>

      {editing && (
        <SessionDialog
          key={'id' in editing ? editing.id : 'new'}
          booking={editing}
          students={students ?? []}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            load()
          }}
        />
      )}
    </>
  )
}

const Skeleton = () => <div aria-busy="true" className="h-48 animate-pulse rounded-lg bg-surface-2" />

function PhoneLink({ phone }: { phone: string }) {
  return (
    <a href={buildWhatsAppLink(whatsappNumber(phone))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 whitespace-nowrap underline decoration-line underline-offset-4 hover:decoration-ink">
      <WhatsAppIcon className="size-4 text-good" />
      <bdi dir="ltr">{phone}</bdi>
    </a>
  )
}

function Requests({ list, onOpen, onDone }: { list: Booking[] | null; onOpen: (b: Booking) => void; onDone: () => void }) {
  const { t } = useLocalized()
  const text = useBookingText()
  const [busy, setBusy] = useState<number | null>(null)
  const [problem, setProblem] = useState<{ id: number; code: string } | null>(null)

  const answer = async (b: Booking, status: 'confirmed' | 'declined') => {
    setBusy(b.id)
    setProblem(null)
    try {
      await api(`/admin/bookings/${b.id}`, { method: 'PATCH', body: { status } })
      onDone()
    } catch (e) {
      setProblem({ id: b.id, code: (e instanceof ApiError && e.fields.time) || 'unknown' })
    } finally {
      setBusy(null)
    }
  }

  if (!list) return <Skeleton />
  if (!list.length) return <p className="max-w-prose text-lg text-muted">{t('desk.noRequests')}</p>
  return (
    <ul className="divide-y divide-line border-b border-line">
      {list.map((b) => (
        <li key={b.id} className="grid gap-x-8 gap-y-4 py-6 first:pt-0 md:grid-cols-[1fr_1.2fr_auto] md:items-start">
          <div>
            <p className="text-lg font-medium" dir="auto">
              {b.student_name}
            </p>
            {b.student_phone && <PhoneLink phone={b.student_phone} />}
          </div>
          <div>
            <p className="font-medium">
              {text.when(b)}, <bdi dir="ltr">{text.hours(b)}</bdi>
            </p>
            <p className="text-muted">{[text.subject(b), text.details(b)].filter(Boolean).join(' · ')}</p>
            {b.note && (
              <p className="mt-2" dir="auto">
                {b.note}
              </p>
            )}
            {problem?.id === b.id && (
              <p role="alert" className="mt-2 text-sm text-bad">
                {t(`errors.${problem.code}`, { defaultValue: t('errors.unknown') })}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy === b.id} onClick={() => void answer(b, 'confirmed')} className="key h-10 border-transparent bg-ink px-4 text-sm text-bg">
              {t('desk.accept')}
            </button>
            <button type="button" onClick={() => onOpen(b)} className="key h-10 px-4 text-sm">
              {t('desk.changeTime')}
            </button>
            <button type="button" disabled={busy === b.id} onClick={() => void answer(b, 'declined')} className="key h-10 px-4 text-sm text-bad">
              {t('desk.decline')}
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Students({ list }: { list: User[] | null }) {
  const { t, num, locale } = useLocalized()
  const [query, setQuery] = useState('')
  if (!list) return <Skeleton />
  if (!list.length) return <p className="max-w-prose text-lg text-muted">{t('desk.noStudents')}</p>
  const q = query.trim().toLowerCase()
  const shown = list.filter((u) => `${u.name} ${u.email} ${u.phone ?? ''}`.toLowerCase().includes(q))
  return (
    <>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('desk.search')} aria-label={t('desk.search')} className="field mb-5 max-w-sm" />
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-240 text-start">
          <thead className="border-b border-line text-sm text-muted">
            <tr>
              {['auth.name', 'auth.email', 'auth.phone', 'desk.joined', 'desk.sessions', 'desk.requests', 'auth.password'].map((k) => (
                <th key={k} scope="col" className="px-4 py-3 text-start font-medium">
                  {t(k)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((u) => (
              <tr key={u.id}>
                <th scope="row" className="px-4 py-3 text-start font-medium">
                  <bdi>{u.name}</bdi>
                </th>
                <td className="px-4 py-3">
                  <a href={`mailto:${u.email}`} className="hover:underline" dir="ltr">
                    {u.email}
                  </a>
                </td>
                <td className="px-4 py-3">{u.phone && <PhoneLink phone={u.phone} />}</td>
                <td className="px-4 py-3 whitespace-nowrap">{new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(u.created_at))}</td>
                <td className="px-4 py-3 tabular-nums">{num(u.sessions_count ?? 0)}</td>
                <td className="px-4 py-3 tabular-nums">{num(u.pending_count ?? 0)}</td>
                <td className="px-4 py-3">
                  <ResetLink student={u} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="px-4 py-6 text-muted">{t('desk.noMatch')}</p>}
      </div>
    </>
  )
}
