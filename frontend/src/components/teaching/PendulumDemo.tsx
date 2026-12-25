import { Pause, Play } from 'lucide-react'
import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocalized } from '../../lib/useLocalized'

const G = 9.81
const THETA0 = 0.38 // starting angle (rad), small enough for the simple formula
const PIVOT = { x: 160, y: 24 }

/** Interactive simple pendulum: change the length, watch the period change. */
export function PendulumDemo() {
  const { t, num } = useLocalized()
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const armRef = useRef<SVGGElement>(null)
  const inView = useInView(wrapRef, { margin: '0px' })
  const [length, setLength] = useState(1) // metres
  const [playing, setPlaying] = useState(!reduce)
  const sliderId = useId()

  const period = 2 * Math.PI * Math.sqrt(length / G)
  const px = 50 + length * 95 // drawn length in SVG units

  useEffect(() => {
    const arm = armRef.current
    if (!arm) return
    const setAngle = (rad: number) => arm.setAttribute('transform', `rotate(${(rad * 180) / Math.PI} ${PIVOT.x} ${PIVOT.y})`)

    if (!playing || !inView) {
      setAngle(THETA0 * 0.6)
      return
    }
    const omega = Math.sqrt(G / length)
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      setAngle(THETA0 * Math.cos(omega * ((now - start) / 1000)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, inView, length])

  const fmt = (n: number) => num(n, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <div ref={wrapRef} className="grid gap-10 md:grid-cols-2 md:items-center">
      <svg viewBox="0 0 320 300" className="mx-auto h-auto w-full max-w-lg" style={{ direction: "ltr" }} aria-hidden="true">
        {/* ceiling */}
        <rect x="90" y="14" width="140" height="10" rx="5" fill="var(--ink)" />
        {/* swing arc guide */}
        <path
          d={`M ${PIVOT.x - px * Math.sin(THETA0)} ${PIVOT.y + px * Math.cos(THETA0)} A ${px} ${px} 0 0 0 ${PIVOT.x + px * Math.sin(THETA0)} ${PIVOT.y + px * Math.cos(THETA0)}`}
          fill="none"
          stroke="var(--lavender-ink)"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeDasharray="4 6"
        />
        <line x1={PIVOT.x} y1={PIVOT.y} x2={PIVOT.x} y2={PIVOT.y + px + 22} stroke="var(--muted)" strokeOpacity="0.4" strokeDasharray="3 5" />
        <g ref={armRef}>
          <line x1={PIVOT.x} y1={PIVOT.y} x2={PIVOT.x} y2={PIVOT.y + px} stroke="var(--ink)" strokeWidth="2.5" />
          <circle cx={PIVOT.x} cy={PIVOT.y + px} r="16" fill="var(--pop-coral)" />
        </g>
        <circle cx={PIVOT.x} cy={PIVOT.y} r="4" fill="var(--ink)" />
      </svg>

      <div>
        <p className="mb-1 text-sm font-medium text-muted">{t('pendulum.period')}</p>
        <p className="font-display text-6xl font-semibold text-pop-butter tabular-nums" dir="ltr">
          T = {fmt(period)} s
        </p>
        <p className="mt-2 text-lg font-medium" dir="ltr" style={{ unicodeBidi: 'isolate' }}>
          T = 2π√(L / g) = 2π√({fmt(length)} / 9.81)
        </p>

        <label htmlFor={sliderId} className="mt-6 mb-2 flex items-center justify-between font-medium">
          <span>{t('pendulum.length')}</span>
          <span className="font-display text-2xl font-semibold text-pop-butter tabular-nums" dir="ltr">
            L = {fmt(length)} m
          </span>
        </label>
        <input
          id={sliderId}
          type="range"
          min={0.25}
          max={2}
          step={0.05}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="range"
          dir="ltr"
        />

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="key bg-ink px-5 py-2.5 text-bg"
          >
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            {playing ? t('pendulum.pause') : t('pendulum.play')}
          </button>
          <p className="max-w-xs font-normal text-muted">{t('pendulum.hint')}</p>
        </div>
      </div>
    </div>
  )
}
