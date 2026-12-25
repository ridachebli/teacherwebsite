import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface Props {
  id?: string
  title?: string
  intro?: string
  className?: string
  children?: ReactNode
}

export function Section({ id, title, intro, className = '', children }: Props) {
  return (
    <section id={id} className={`relative scroll-mt-16 overflow-x-clip py-20 sm:py-28 ${className}`}>
      <div className="wrap">
        {title && (
          <Reveal className="mb-10 max-w-4xl sm:mb-14">
            <h2 className="display-section">{title}</h2>
            {intro && <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl">{intro}</p>}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  )
}
