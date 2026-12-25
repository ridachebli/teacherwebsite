import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

const G = 9.81
const SIZE = 'text-[clamp(1.9rem,8vw,7rem)]'

/**
 * Letters hanging on strings, each a little longer than the last. Released
 * together, they drift into a wave and settle. Touch them to push.
 */
export function SwingName({ text, splitLetters }: { text: string; splitLetters: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  // Arabic letters join, so only whole words may be separated
  const parts = splitLetters ? [...text] : text.split(' ').flatMap((w, i) => (i ? [' ', w] : [w]))

  useEffect(() => {
    const root = ref.current
    if (!root || reduce) return
    const els = [...root.querySelectorAll<HTMLElement>('[data-bob]')]
    const bobs = els.map((_, i) => ({ a: 0, w: 0, len: 0.7 + (i / els.length) * 0.9 }))
    let raf = 0
    let last = 0
    let started = false
    const tick = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000)
      last = now
      bobs.forEach((b, i) => {
        b.w += (-(G / b.len) * Math.sin(b.a) - 0.28 * b.w) * dt
        b.a += b.w * dt
        els[i].style.transform = `rotate(${b.a}rad)`
      })
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (!entry.isIntersecting) return
      if (!started) for (const b of bobs) b.a = splitLetters ? 0.62 : 0.16
      started = true
      last = performance.now()
      raf = requestAnimationFrame(tick)
    })
    io.observe(root)
    const push = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-bob]')
      const b = el && bobs[els.indexOf(el)]
      if (b) b.w = Math.max(-4, Math.min(4, b.w - (e.movementX || 6) * 0.18))
    }
    root.addEventListener('pointermove', push)
    root.addEventListener('pointerdown', push)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      root.removeEventListener('pointermove', push)
      root.removeEventListener('pointerdown', push)
    }
  }, [text, reduce, splitLetters])

  return (
    <div ref={ref} aria-hidden="true" className="flex justify-center border-t border-line select-none">
      {parts.map((c, i) =>
        c === ' ' ? (
          <span key={i} className={`w-[0.28em] ${SIZE}`} />
        ) : (
          <span key={i} data-bob className="flex origin-top flex-col items-center">
            <span className="w-px bg-pop-butter" style={{ height: `clamp(36px, ${4 + (i / parts.length) * 3}vw, 110px)` }} />
            <span className={`font-display leading-[0.95] font-medium ${SIZE}`}>{c}</span>
          </span>
        ),
      )}
    </div>
  )
}
