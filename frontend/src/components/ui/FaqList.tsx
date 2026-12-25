import { Plus } from 'lucide-react'
import type { Faq } from '../../content/types'
import { useLocalized } from '../../lib/useLocalized'

/** Accessible accordion built on <details>/<summary>. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  const { p } = useLocalized()
  return (
    <div className="border-t border-line">
      {faqs.map((f) => (
        <details key={f.slug} name="faq" className="border-b border-line">
          <summary className="group flex items-center justify-between gap-6 py-6 font-display text-xl font-medium sm:text-2xl">
            <span className="transition-transform duration-300 ease-settle group-hover:translate-x-2 rtl:group-hover:-translate-x-2">{p(f.question)}</span>
            <span className="faq-icon grid size-9 shrink-0 place-items-center text-ink transition-transform duration-500 ease-drop">
              <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
          </summary>
          <p className="max-w-2xl pb-7 text-lg leading-relaxed text-muted">{p(f.answer)}</p>
        </details>
      ))}
    </div>
  )
}
