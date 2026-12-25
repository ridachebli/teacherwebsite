import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'whatsapp'
type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'border-transparent bg-ink text-bg hover:bg-ink/88',
  secondary: 'text-ink hover:bg-surface-2',
  whatsapp: 'border-transparent bg-[#1c6b4c] text-white hover:bg-[#175a40]',
}
const sizes: Record<Size, string> = {
  md: 'px-5 py-2.5 text-base',
  lg: 'px-6 py-3.5 text-lg',
}

interface Common {
  children: ReactNode
  variant?: Variant
  size?: Size
  className?: string
}
type Props =
  | (Common & { to: string; href?: never; onClick?: never; type?: never })
  | (Common & { href: string; to?: never; onClick?: never; type?: never })
  | (Common & { onClick?: () => void; type?: 'button' | 'submit'; to?: never; href?: never })

export function Button({ children, variant = 'primary', size = 'md', className = '', ...rest }: Props) {
  const cls = `key ${variants[variant]} ${sizes[size]} ${className}`

  if ('to' in rest && rest.to) {
    return (
      <Link to={rest.to} className={cls}>
        {children}
      </Link>
    )
  }
  if ('href' in rest && rest.href) {
    return (
      <a href={rest.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    )
  }
  const { onClick, type = 'button' } = rest as { onClick?: () => void; type?: 'button' | 'submit' }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {children}
    </button>
  )
}
