import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocalized } from '../../lib/useLocalized'

const W = 600
const H = 200

function wavePath(amp: number, freq: number, phase: number) {
  let d = ''
  for (let x = 0; x <= W; x += 4) {
    const y = H / 2 - amp * 80 * Math.sin((2 * Math.PI * freq * x) / W - phase)
    d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)} `
  }
  return d
}

/** y = A·sin(2πf·x) with live sliders and a travelling animation. */
export function WaveSliderDemo() {
  const { t, num } = useLocalized()
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const inView = useInView(wrapRef)
  const [amp, setAmp] = useState(0.7)
  const [freq, setFreq] = useState(2)
  const ampId = useId()
  const freqId = useId()

  useEffect(() => {
    const path = pathRef.current
    if (!path) return
    if (reduce || !inView) {
      path.setAttribute('d', wavePath(amp, freq, 0))
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      path.setAttribute('d', wavePath(amp, freq, ((now - start) / 1000) * 2.2))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [amp, freq, reduce, inView])

  const f1 = (n: number) => num(n, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

  return (
    <div ref={wrapRef}>
      <p className="mb-6 font-display text-2xl font-semibold sm:text-5xl" dir="ltr">
        y = <span className="text-blush-ink">{f1(amp)}</span> · sin(2π · <span className="text-sky-ink">{f1(freq)}</span> · x)
      </p>

      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" style={{ direction: "ltr" }} aria-hidden="true">
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="var(--muted)" strokeOpacity="0.5" strokeDasharray="4 6" />
        <line x1="0" y1={H / 2 - amp * 80} x2={W} y2={H / 2 - amp * 80} stroke="var(--blush-ink)" strokeOpacity="0.35" strokeDasharray="2 6" />
        <line x1="0" y1={H / 2 + amp * 80} x2={W} y2={H / 2 + amp * 80} stroke="var(--blush-ink)" strokeOpacity="0.35" strokeDasharray="2 6" />
        <path ref={pathRef} d={wavePath(amp, freq, 0)} fill="none" stroke="var(--pop-butter)" strokeWidth="6" strokeLinecap="round" />
      </svg>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={ampId} className="mb-2 flex justify-between font-medium">
            <span>{t('wave.amplitude')}</span>
            <span className="font-display text-2xl text-blush-ink tabular-nums">{f1(amp)}</span>
          </label>
          <input id={ampId} type="range" min={0.1} max={1} step={0.1} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="range" dir="ltr" />
        </div>
        <div>
          <label htmlFor={freqId} className="mb-2 flex justify-between font-medium">
            <span>{t('wave.frequency')}</span>
            <span className="font-display text-2xl text-sky-ink tabular-nums">{f1(freq)}</span>
          </label>
          <input id={freqId} type="range" min={0.5} max={5} step={0.5} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="range" dir="ltr" />
        </div>
      </div>
    </div>
  )
}
