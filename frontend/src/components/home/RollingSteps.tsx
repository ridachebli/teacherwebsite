import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef, useState } from 'react'
import { useLocalized } from '../../lib/useLocalized'
import { useMedia } from '../../lib/useMedia'

const ROW = 300

/** SVG path that bends from side to side, one bend per step (1000 units wide). */
function track(count: number, small: boolean) {
  const x = (i: number) => (small ? (i % 2 ? 115 : 65) : i % 2 ? 750 : 250)
  const y = (i: number) => i * ROW + ROW / 2
  const start = small ? 90 : 500
  let s = `M${start} 0 C${start} ${ROW * 0.25} ${x(0)} ${ROW * 0.15} ${x(0)} ${y(0)}`
  for (let i = 1; i < count; i++) s += ` C${x(i - 1)} ${y(i - 1) + ROW * 0.6} ${x(i)} ${y(i) - ROW * 0.6} ${x(i)} ${y(i)}`
  return `${s} V${count * ROW}`
}

/** The booking process as a hill: a ball rolls past the five steps. */
export function RollingSteps() {
  const { t, num, lang } = useLocalized()
  const steps = t('home.steps', { returnObjects: true }) as { title: string; text: string }[]
  const reduce = useReducedMotion()
  const small = useMedia('(max-width: 767px)')
  const flip = lang === 'ar' ? -1 : 1
  const box = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const trail = useRef<SVGPathElement>(null)
  const ball = useRef<HTMLDivElement>(null)
  const [lit, setLit] = useState(-1)
  const count = steps.length
  const total = count * ROW

  const d = track(count, small)

  const { scrollYProgress } = useScroll({ target: box, offset: ['start 65%', 'end 60%'] })
  const roll = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.6 })

  useMotionValueEvent(reduce ? scrollYProgress : roll, 'change', (v) => {
    const line = path.current
    const el = ball.current
    if (!line || !el) return
    const k = Math.max(0, Math.min(1, v))
    const len = line.getTotalLength()
    const q = line.getPointAtLength(k * len)
    el.style.left = `${(flip > 0 ? q.x : 1000 - q.x) / 10}%`
    el.style.top = `${(q.y / total) * 100}%`
    el.style.transform = `translate(-50%, -50%) rotate(${k * len * 1.3 * flip}deg)`
    if (trail.current) trail.current.style.clipPath = `inset(-20px -20px ${total - q.y}px -20px)`
    setLit(Math.floor((q.y + ROW * 0.12) / ROW - 0.5))
  })

  return (
    <section className="overflow-x-clip bg-surface-2 py-24 sm:py-32">
      <div className="wrap">
        <h2 className="display-section max-w-4xl">{t('home.stepsTitle')}</h2>
        <div ref={box} className="relative mt-10" style={{ height: total }}>
          <div aria-hidden="true">
            <svg viewBox={`0 0 1000 ${total}`} preserveAspectRatio="none" className="absolute inset-0 size-full rtl:-scale-x-100">
              <path ref={path} d={d} fill="none" stroke="var(--ink)" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <path
                ref={trail}
                d={d}
                fill="none"
                stroke="var(--ink)"
                strokeWidth="2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ clipPath: `inset(-20px -20px ${total}px -20px)`, transformBox: 'view-box' }}
              />
            </svg>
            <div
              ref={ball}
              className="absolute z-10 grid size-12 place-items-center rounded-full bg-board shadow-lg shadow-black/25 sm:size-16"
              style={{ left: small ? (flip > 0 ? '9%' : '91%') : '50%', top: 0, transform: 'translate(-50%, -50%)' }}
            >
              <span className="font-display text-2xl text-[#dcb768] italic sm:text-3xl">π</span>
            </div>
          </div>
          <ol>
            {steps.map((step, i) => (
              <li
                key={i}
                className={`absolute flex w-full items-center ps-[25%] md:w-[46%] md:ps-0 ${i % 2 ? 'md:start-0' : 'md:start-[54%]'}`}
                style={{ top: i * ROW, height: ROW }}
              >
                <div className={`transition duration-500 ease-drop ${lit >= i || reduce ? '' : 'translate-y-4 opacity-60'}`}>
                  <h3 className="text-2xl sm:text-4xl">
                    {num(i + 1)}. {step.title}
                  </h3>
                  <p className="mt-3 max-w-md text-lg text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
