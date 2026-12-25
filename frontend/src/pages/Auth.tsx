import { useId, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { Model3D } from '../components/model/Model3D'
import { errorProps } from '../components/ui/errorProps'
import { Field, FormError } from '../components/ui/Field'
import { Seo } from '../components/ui/Seo'
import { ApiError } from '../lib/api'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'

/** Sign in and sign up share one screen. */
export default function Auth({ mode }: { mode: 'login' | 'signup' }) {
  const { t } = useLocalized()
  const { user, login, signup } = useAuth()
  const brand = useBrand()
  const state = useLocation().state as { from?: string } | null
  const id = useId()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const isNew = mode === 'signup'
  const fields = error instanceof ApiError ? error.fields : {}

  if (user) return <Navigate to={user.is_admin ? '/admin' : (state?.from ?? '/account')} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await (isNew ? signup(form) : login(form.email, form.password))
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  const input = (key: keyof typeof form, type: string, autoComplete: string) => (
    <Field id={`${id}-${key}`} label={t(`auth.${key}`)} error={fields[key]}>
      <input
        id={`${id}-${key}`}
        type={type}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        autoComplete={autoComplete}
        required
        minLength={key === 'password' && isNew ? 8 : undefined}
        maxLength={key === 'password' ? 72 : 190}
        dir={key === 'name' ? 'auto' : 'ltr'}
        className="field rtl:text-end"
        {...errorProps(`${id}-${key}`, fields[key])}
      />
    </Field>
  )

  return (
    <>
      <Seo title={t(isNew ? 'auth.signup' : 'auth.login')} brand={brand} />
      <section className="grid min-h-svh pt-16 lg:grid-cols-2">
        <div className="mx-auto flex w-full max-w-md flex-col justify-center px-5 py-14">
          <h1 className="text-4xl">{t(isNew ? 'auth.signupTitle' : 'auth.loginTitle')}</h1>
          <p className="mt-3 text-muted">{t(isNew ? 'auth.signupText' : 'auth.loginText')}</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {isNew && input('name', 'text', 'name')}
            {input('email', 'email', 'email')}
            {isNew && input('phone', 'tel', 'tel')}
            {input('password', 'password', isNew ? 'new-password' : 'current-password')}
            <FormError error={error} known={Object.keys(form)} />
            <button type="submit" disabled={busy} className="key w-full border-transparent bg-ink py-3 text-bg">
              {t(busy ? 'auth.wait' : isNew ? 'auth.signup' : 'auth.login')}
            </button>
          </form>
          <p className="mt-6 text-sm text-muted">
            {t(isNew ? 'auth.haveAccount' : 'auth.noAccount')}{' '}
            <Link to={isNew ? '/login' : '/signup'} state={state} className="font-medium text-ink underline decoration-pop-butter underline-offset-4">
              {t(isNew ? 'auth.login' : 'auth.signup')}
            </Link>
          </p>
          {!isNew && (
            <p className="mt-2 text-sm text-muted">
              <Link to="/forgot" className="font-medium text-ink underline decoration-pop-butter underline-offset-4">
                {t('auth.forgot')}
              </Link>
            </p>
          )}
        </div>
        <div className="on-board relative hidden lg:block">
          <Model3D form={isNew ? 'books' : 'cap'} className="absolute inset-0 size-full" />
        </div>
      </section>
    </>
  )
}
