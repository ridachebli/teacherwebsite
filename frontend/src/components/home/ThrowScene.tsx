import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useId, useRef, useState, type ReactNode } from 'react'
import { useLocalized } from '../../lib/useLocalized'
import { useMedia } from '../../lib/useMedia'

const V = 20
const G = 9.81
// The picture is to scale: 46 m wide
const W = 1000
const S = W / 46
const GROUND = 490
const X0 = 50

/** A projectile problem where scrolling is time. */
export function ThrowScene() {
  const { t, num } = useLocalized()
  const reduce = useReducedMotion()
  const small = useMedia('(max-width: 767px)')
  const ref = useRef<HTMLElement>(null)
  const sliderId = useId()
  const [angle, setAngle] = useState(60)
  const [progress, setProgress] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', setProgress)

  const rad = (angle * Math.PI) / 180
  const vx = V * Math.cos(rad)
  const vy = V * Math.sin(rad)
  const flight = (2 * vy) / G
  const range = vx * flight
  const k = reduce ? 1 : Math.min(1, Math.max(0, (progress - 0.06) / 0.74))
  const time = k * flight
  const landed = k >= 1
  const height = (s: number) => vy * s - (G * s * s) / 2
  const at = (s: number) => ({ x: X0 + vx * s * S, y: GROUND - height(s) * S })
  const path = (to: number) =>
    Array.from({ length: 61 }, (_, i) => at((to * i) / 60))
      .map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`)
      .join('')
  const ball = at(time)
  const vyNow = vy - G * time
  const u = small ? 1.9 : 1 // lines and labels keep their size on phones
  const arrow = 5.2 * u
  const tick = small ? 10 : 5
  const f1 = (n: number) => num(n, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const f2 = (n: number) => num(n, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const vX = <>v<sub>x</sub></>
  const vY = <>v<sub>y</sub></>
  const lines: { from: number; text: ReactNode }[] = [
    { from: 0, text: <>{vX} = 20 · cos {angle}° = {f1(vx)} m/s</> },
    { from: 0.22, text: <>{vY} = 20 · sin {angle}° = {f1(vy)} m/s</> },
    { from: 0.55, text: <>t = 2{vY} / g = {f2(flight)} s</> },
    { from: 0.98, text: <>x = {vX} · t = {f1(range)} m</> },
  ]
  const readouts = [
    [t('throw.time'), `${f2(time)} s`],
    [t('throw.height'), `${f1(Math.max(0, height(time)))} m`],
    [t('throw.distance'), `${f1(vx * time)} m`],
  ]

  return (
    <section ref={ref} className={`on-board relative ${reduce ? '' : 'h-[340vh]'}`}>
      <div className={`flex flex-col justify-center overflow-hidden pt-22 pb-6 ${reduce ? 'min-h-svh' : 'sticky top-0 h-svh'}`}>
        <div className="wrap grid items-center gap-x-10 gap-y-4 lg:grid-cols-[0.62fr_1fr]">
          <div>
            <h2 className="display-section">{t('throw.title')}</h2>
            <p className="mt-3 hidden max-w-md text-lg font-normal text-muted sm:block">{t('throw.intro')}</p>
            <p className="mt-3 max-w-md text-lg font-medium sm:mt-6 sm:text-xl">{t('throw.problem', { angle: num(angle) })}</p>

            <label htmlFor={sliderId} className="mt-4 flex max-w-md items-baseline justify-between font-medium sm:mt-7">
              <span>{t('throw.angle')}</span>
              <span className="font-display text-3xl font-semibold text-pop-butter tabular-nums">{num(angle)}°</span>
            </label>
            <input
              id={sliderId}
              type="range"
              min={15}
              max={75}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="range mt-2 max-w-md"
              dir="ltr"
            />
          </div>

          <div>
            <svg viewBox={`0 0 ${W} 560`} className="h-auto w-full overflow-visible" style={{ direction: 'ltr' }} aria-hidden="true">
              <line x1={X0 - 40} x2={W} y1={GROUND} y2={GROUND} stroke="var(--ink)" strokeWidth={2 * u} strokeLinecap="round" />
              {Array.from({ length: 40 / tick + 1 }, (_, i) => i * tick).map((m) => (
                <g key={m}>
                  <line x1={X0 + m * S} x2={X0 + m * S} y1={GROUND} y2={GROUND + 12 * u} stroke="var(--ink)" strokeWidth={3 * u} />
                  <text x={X0 + m * S} y={GROUND + 36 * u} textAnchor="middle" fill="var(--muted)" fontSize={19 * u} fontWeight="700">
                    {m}
                  </text>
                </g>
              ))}

              <path d={path(flight)} fill="none" stroke="var(--ink)" strokeOpacity="0.28" strokeWidth={3 * u} strokeDasharray={`${2 * u} ${12 * u}`} strokeLinecap="round" />
              <path d={path(time)} fill="none" stroke="var(--pop-butter)" strokeWidth={3.5 * u} strokeLinecap="round" />

              {/* the ball at equal time steps, like a strobe photo */}
              {Array.from({ length: Math.floor(time / 0.25) + 1 }, (_, i) => at(i * 0.25)).map((q, i) => (
                <circle key={i} cx={q.x} cy={q.y} r={8 * u} fill="var(--board)" stroke="var(--pop-butter)" strokeWidth={3 * u} />
              ))}

              {!landed && (
                <g strokeWidth={3 * u} strokeLinecap="round" fontSize={24 * u} fontWeight="800">
                  <line x1={ball.x} y1={ball.y} x2={ball.x + vx * arrow} y2={ball.y} stroke="var(--pop-sky)" />
                  <text x={ball.x + vx * arrow + 12 * u} y={ball.y - 12 * u} fill="var(--pop-sky)">
                    v<tspan dy={6 * u} fontSize={17 * u}>x</tspan>
                  </text>
                  <line x1={ball.x} y1={ball.y} x2={ball.x} y2={ball.y - vyNow * arrow} stroke="var(--pop-coral)" />
                  <text x={ball.x + 14 * u} y={ball.y - vyNow * arrow + (vyNow > 0 ? 0 : 18 * u)} fill="var(--pop-coral)">
                    v<tspan dy={6 * u} fontSize={17 * u}>y</tspan>
                  </text>
                </g>
              )}
              <circle cx={ball.x} cy={ball.y} r={14 * u} fill="var(--pop-coral)" />
            </svg>

            <div className="mt-2 flex flex-wrap items-start gap-x-12 gap-y-3">
              <dl className="flex gap-7">
                {readouts.map(([name, value]) => (
                  <div key={name} className="min-w-20">
                    <dt className="text-sm font-medium text-muted">{name}</dt>
                    <dd className="font-display text-2xl font-semibold whitespace-nowrap tabular-nums" dir="ltr">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <ol className="font-display text-base font-medium tabular-nums sm:text-lg" dir="ltr">
                {lines.map((l) => (
                  <li key={l.from} className={`transition duration-500 ease-drop ${k >= l.from ? '' : 'translate-y-3 opacity-0'} ${l.from > 0.9 ? 'text-pop-butter' : ''}`}>
                    {l.text}
                  </li>
                ))}
              </ol>
            </div>
            <p className={`mt-3 min-h-14 pe-16 text-lg sm:pe-0 font-medium text-pop-butter transition duration-500 ${landed ? '' : 'opacity-0'}`}>
              {angle === 45 ? t('throw.best') : t('throw.done', { r: f1(range), twin: num(90 - angle) })}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
