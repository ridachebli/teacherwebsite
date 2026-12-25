import { useAnimationFrame, useInView, useReducedMotion, useScroll, useVelocity } from 'motion/react'
import { useRef } from 'react'

const FORMULAS = [
  'F = ma', 'Δ = b² − 4ac', 'a² + b² = c²', 'O(n log n)', 'V = RI', '192.168.0.1', 'PV = nRT',
  'sin²θ + cos²θ = 1', 'if (x < pivot)', 'E = kq / r²', 'x = v · t', 'HTTPS : 443',
]

/** A belt of formulas. Scrolling pushes it: faster scroll, faster belt. */
export function FormulaMarquee({ className = '' }: { className?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const inView = useInView(track)
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const x = useRef(0)

  useAnimationFrame((_, delta) => {
    const el = track.current
    if (!el || reduce || !inView) return
    const push = Math.max(-1600, Math.min(1600, velocity.get() * 0.6))
    x.current -= ((70 + push) * Math.min(delta, 50)) / 1000
    const half = el.scrollWidth / 2
    if (half) x.current = ((x.current % half) - half) % half
    el.style.transform = `translate3d(${x.current}px, 0, 0)`
  })

  return (
    <div aria-hidden="true" dir="ltr" className={`overflow-hidden border-y border-line py-5 ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {FORMULAS.map((f) => (
              <span key={f} className="flex items-center font-display text-2xl whitespace-nowrap italic sm:text-3xl">
                <span className="px-6 sm:px-9">{f}</span>
                <span className="size-1.5 rounded-full bg-pop-butter" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
