import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { errorProps } from '../components/ui/errorProps'
import { Field, FormError } from '../components/ui/Field'
import { Seo } from '../components/ui/Seo'
import { api, ApiError } from '../lib/api'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'
import { useWhatsApp } from '../lib/useWhatsApp'

const underline = 'font-medium text-ink underline decoration-pop-butter underline-offset-4'

function Panel({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  const brand = useBrand()
  return (
    <>
      <Seo title={title} brand={brand} />
      <section className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-5 pt-28 pb-20">
        <h1 className="text-4xl">{title}</h1>
        <p className="mt-3 text-muted" role="status">
          {text}
        </p>
        {children}
      </section>
    </>
  )
}

/** The site sends no emails: the tutor makes the link and sends it on WhatsApp. */
export function Forgot() {
  const { t } = useLocalized()
  const { link, tutor } = useWhatsApp()

  return (
    <Panel title={t('reset.forgotTitle')} text={t('reset.forgotText', { tutor })}>
      <a href={link(t('auth.forgotMessage', { tutor }))} target="_blank" rel="noopener noreferrer" className="key mt-8 w-full border-transparent bg-ink py-3 text-bg">
        {t('auth.forgotLink')}
      </a>
      <p className="mt-6 text-sm">
        <Link to="/login" className={underline}>
          {t('reset.back')}
        </Link>
      </p>
    </Panel>
  )
}

/** Opened from the link: choose a new password. */
export function Reset() {
  const { t } = useLocalized()
  const { login } = useAuth()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const id = useId()
  // kept here, then removed from the address bar
  const [secret] = useState(() => new URLSearchParams(hash.slice(1)))
  const [password, setPassword] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const email = secret.get('email') ?? ''
  const token = secret.get('token') ?? ''
  const fields = error instanceof ApiError ? error.fields : {}

  useEffect(() => {
    if (hash) void navigate('/reset', { replace: true })
  }, [hash, navigate])

  if (!email || !token || fields.token) {
    return (
      <Panel title={t('reset.title')} text={t('errors.reset_invalid')}>
        <Link to="/forgot" className="key mt-8 border-transparent bg-ink py-3 text-bg">
          {t('reset.again')}
        </Link>
      </Panel>
    )
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api('/auth/reset', { method: 'POST', body: { email, token, password } })
    } catch (err) {
      setError(err)
      setBusy(false)
      return
    }
    // the password is changed: if signing in fails now, the login page takes over
    const user = await login(email, password).catch(() => null)
    void navigate(user ? (user.is_admin ? '/admin' : '/account') : '/login', { replace: true })
  }

  return (
    <Panel title={t('reset.title')} text={t('reset.text')}>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field id={`${id}-email`} label={t('auth.email')}>
          <input id={`${id}-email`} type="email" readOnly autoComplete="username" dir="ltr" value={email} className="field text-muted rtl:text-end" />
        </Field>
        <Field id={`${id}-password`} label={t('reset.newPassword')} error={fields.password}>
          <input id={`${id}-password`} type="password" required minLength={8} maxLength={72} autoComplete="new-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} className="field rtl:text-end" {...errorProps(`${id}-password`, fields.password)} />
        </Field>
        <FormError error={error} known={['password', 'token']} />
        <button type="submit" disabled={busy} className="key w-full border-transparent bg-ink py-3 text-bg">
          {t(busy ? 'auth.wait' : 'reset.save')}
        </button>
      </form>
    </Panel>
  )
}
