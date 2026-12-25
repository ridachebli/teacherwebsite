import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { motion, useInView, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { useContent } from '../../content/context'
import { CATEGORIES, type Category } from '../../content/types'
import { useLocalized } from '../../lib/useLocalized'
import { useMedia } from '../../lib/useMedia'
import { Icon } from '../ui/Icon'
import { CATEGORY_FORM } from '../model/forms'
import { Model3D } from '../model/Model3D'
import { Reveal } from '../ui/Reveal'

/** Which way the pages turn: over a spine on the left, on the right (Arabic), or upward like a notepad (phones). */
type Bind = 'ltr' | 'rtl' | 'up'

const STRIPS = 7 // each page is cut into strips so that it can bend
const px = (k: number) => `calc(var(--pw) * ${k})`

/** Cloth colour of each chapter opener */
const CLOTH: Record<Category, string> = { math: '#1f4a3f', physics: '#74402c', cs: '#2b4757' }
const PAPER = '#f7f3e8'
const INK = '#15241f'
// the cut edges of the pages below the open one
const EDGES = Array.from({ length: 9 }, (_, i) => `0 ${i + 1}px 0 ${i % 2 ? '#fbf8ef' : '#cfc7b2'}`).join(', ')

/** One leaf of the book: a chain of strips, so the free edge trails behind the turn. */
function Leaf({ index, total, turned, bind, front, back, instant }: { index: number; total: number; turned: boolean; bind: Bind; front: ReactNode; back: ReactNode; instant: boolean }) {
  const t = useSpring(turned ? 1 : 0, { stiffness: 42, damping: 13.5 })

  useEffect(() => {
    if (instant) t.jump(turned ? 1 : 0)
    else t.set(turned ? 1 : 0)
  }, [turned, instant, t])

  const axis = bind === 'up' ? 'rotateX' : 'rotateY'
  const sign = bind === 'ltr' ? -1 : 1
  const base = useTransform(t, (v) => `translateZ(${(total - index) * 1.5 * (1 - v) + index * 1.5 * v}px) ${axis}(${sign * 180 * v}deg)`)
  const bend = useTransform(t, (v) => `${axis}(${(-sign * 62 * Math.sin(Math.PI * Math.max(0, Math.min(1, v)))) / (STRIPS - 1)}deg)`)
  const shade = useTransform(t, (v) => 0.3 * Math.sin(Math.PI * Math.max(0, Math.min(1, v))))

  return (
    <motion.div style={{ transform: base, transformOrigin: ORIGIN[bind] }} className={`absolute transform-3d ${PLACE[bind]}`}>
      <Strip i={0} bind={bind} bend={bend} shade={shade} front={front} back={back} />
    </motion.div>
  )
}

const ORIGIN: Record<Bind, string> = { ltr: '0 50%', rtl: '100% 50%', up: '50% 0' }
// a leaf at rest covers the half after the spine
const PLACE: Record<Bind, string> = {
  ltr: 'left-1/2 top-0 h-full w-1/2',
  rtl: 'right-1/2 top-0 h-full w-1/2',
  up: 'top-1/2 left-0 h-1/2 w-full',
}

function Strip({ i, bind, bend, shade, front, back }: { i: number; bind: Bind; bend: MotionValue<string>; shade: MotionValue<number>; front: ReactNode; back: ReactNode }) {
  const up = bind === 'up'
  const size = 100 / STRIPS
  const near = -i * 100 // offset of the page inside this strip, counted from the spine
  const far = -(STRIPS - 1 - i) * 100
  const box: CSSProperties = up
    ? { height: i ? '100%' : `${size}%`, width: '100%', top: i ? '100%' : 0, left: 0 }
    : { width: i ? '100%' : `${size}%`, height: '100%', top: 0, [bind === 'ltr' ? 'left' : 'right']: i ? '100%' : 0 }
  const page = (offset: number): CSSProperties =>
    up ? { top: `${offset}%`, left: 0, width: '100%', height: `${STRIPS * 100}%` } : { left: `${offset}%`, top: 0, height: '100%', width: `${STRIPS * 100}%` }
  // 1px overlap hides the seams
  const face = `absolute overflow-hidden backface-hidden ${up ? 'inset-x-0 -inset-y-px' : 'inset-y-0 -inset-x-px'}`
  const inner = up ? 'my-px' : 'mx-px'

  return (
    <motion.div style={{ ...box, transform: i ? bend : 'none', transformOrigin: ORIGIN[bind] }} className="absolute transform-3d">
      <div className={face}>
        <div className={`absolute inset-0 ${inner}`}>
          <div className="absolute" style={page(bind === 'rtl' ? far : near)}>
            {front}
          </div>
        </div>
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-[#0b1512]" />
      </div>
      <div className={`${face} ${up ? 'rotate-x-180' : 'rotate-y-180'}`}>
        <div className={`absolute inset-0 ${inner}`}>
          <div className="absolute" style={page(bind === 'rtl' ? near : far)}>
            {back}
          </div>
        </div>
        <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-[#0b1512]" />
      </div>
      {i < STRIPS - 1 && <Strip i={i + 1} bind={bind} bend={bend} shade={shade} front={front} back={back} />}
    </motion.div>
  )
}

/** A 3D book of the subjects. It opens and turns by itself until someone takes over. */
export function SubjectBook() {
  const { content } = useContent()
  const { t, p, lang } = useLocalized()
  const reduce = useReducedMotion() ?? false
  const small = useMedia('(max-width: 767px)')
  const bind: Bind = small ? 'up' : lang === 'ar' ? 'rtl' : 'ltr'
  const cats = CATEGORIES.filter((c) => content.subjects.some((x) => x.category === c))
  const last = cats.length

  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box, { amount: 0.45 })
  const [open, setOpen] = useState(0) // how many leaves are turned; 0 is the closed book
  const [auto, setAuto] = useState(true)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const rx = useSpring(0, { stiffness: 70, damping: 14 })
  const ry = useSpring(0, { stiffness: 70, damping: 14 })

  useEffect(() => {
    if (!inView || !auto || reduce) return
    const id = setTimeout(() => setOpen((o) => (o >= last ? 0 : o + 1)), open === 0 ? 1100 : 4200)
    return () => clearTimeout(id)
  }, [inView, auto, reduce, open, last])

  const go = (step: number) => {
    setAuto(false)
    setOpen((o) => Math.max(0, Math.min(last, o + step)))
  }
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const from = swipe.current
    swipe.current = null
    if (!from) return
    const dx = e.clientX - from.x
    const dy = e.clientY - from.y
    const r = e.currentTarget.getBoundingClientRect()
    if (Math.hypot(dx, dy) < 12) {
      // a click: the half after the spine turns forward, the other half turns back
      const after = bind === 'up' ? e.clientY > r.top + r.height / 2 : bind === 'ltr' ? e.clientX > r.left + r.width / 2 : e.clientX < r.left + r.width / 2
      go(open === 0 || after ? 1 : -1)
    } else if (Math.abs(dx) > 40) {
      go(dx < 0 === (bind !== 'rtl') ? 1 : -1)
    }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 22)
    rx.set(((e.clientY - r.top) / r.height - 0.5) * -14)
  }

  const cover = (
    <div className="size-full bg-[#12302a] text-[#dcb768]" style={{ padding: px(0.055) }}>
      <div className="flex size-full flex-col justify-between border border-[#dcb768]/60" style={{ padding: px(0.065) }}>
        <span className="font-display leading-[1.05] font-medium rtl:leading-snug" style={{ fontSize: px(small ? 0.1 : 0.14) }}>
          {t('home.subjectsEyebrow')}
        </span>
        <span className="font-display" style={{ fontSize: px(0.06) }}>
          {p(content.settings.brand)}
        </span>
      </div>
    </div>
  )
  // long words (Mathématiques) must still fit on the page
  const titleSize = (s: string) => Math.min(0.135, 1.32 / Math.max(...s.split(' ').map((w) => w.length)))
  const opener = (cat: Category) => (
    <div className="size-full text-[#f7f3e8]" style={{ background: CLOTH[cat], padding: px(0.08) }}>
            <span className="block font-display leading-[1.05] font-medium tracking-tight rtl:leading-tight rtl:tracking-normal" style={{ fontSize: px(titleSize(t(`common.${cat}`))) }}>
        {t(`common.${cat}`)}
      </span>
    </div>
  )
  const topics = (cat: Category) => (
    <div
      className="flex size-full flex-col justify-center"
      style={{ padding: px(small ? 0.06 : 0.09), gap: px(small ? 0.035 : 0.075), color: INK, background: PAPER }}
    >
      {content.subjects
        .filter((x) => x.category === cat)
        .map((x) => (
          <span key={x.slug} className="flex items-start" style={{ gap: px(0.04) }}>
            <span className="grid shrink-0 place-items-center rounded-full text-[#f7f3e8]" style={{ background: CLOTH[cat], width: px(0.12), height: px(0.12) }}>
              <Icon of={x.icon} style={{ width: px(0.065), height: px(0.065) }} strokeWidth={1.75} />
            </span>
            <span className="min-w-0">
              <span className="block font-display leading-tight font-medium" style={{ fontSize: px(0.066) }}>
                {p(x.name)}
              </span>
              {!small && (
                <span className="mt-1 block leading-snug opacity-75" style={{ fontSize: px(0.04) }}>
                  {p(x.description)}
                </span>
              )}
            </span>
          </span>
        ))}
    </div>
  )

  // Leaf i shows the topics of subject i on its front and opens subject i+1 on its back
  const leaves = [
    { front: cover, back: opener(cats[0]) },
    ...cats.map((cat, i) => ({ front: topics(cat), back: cats[i + 1] ? opener(cats[i + 1]) : null })),
  ]
  const shift = open ? '0px' : bind === 'up' ? 'calc(var(--ph) * -0.5)' : `calc(var(--pw) * ${bind === 'ltr' ? -0.5 : 0.5})`

  return (
    <section className="overflow-clip bg-bg py-20 sm:py-24" aria-label={t('home.subjectsEyebrow')}>
      <div className="wrap">
        <Reveal className="grid gap-x-12 gap-y-4 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <h2 className="display-section">{t('home.subjectsTitle')}</h2>
          <p className="max-w-md text-lg text-muted">{t('home.subjectsIntro')}</p>
        </Reveal>

        {/* The book is a picture; this list says the same thing to screen readers */}
        <ul className="sr-only">
          {cats.map((cat) => (
            <li key={cat}>
              {t(`common.${cat}`)}: {content.subjects.filter((x) => x.category === cat).map((x) => p(x.name)).join(', ')}
            </li>
          ))}
        </ul>

        <div
          ref={box}
          aria-hidden="true"
          onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={onUp}
          onPointerMove={onMove}
          onPointerLeave={() => {
            rx.set(0)
            ry.set(0)
          }}
          className={`relative mx-auto mt-10 cursor-pointer touch-pan-y select-none ${small ? '[--ph:calc(var(--pw)*0.74)] [--pw:min(88vw,430px)]' : '[--ph:calc(var(--pw)*1.2)] [--pw:min(41vw,450px,62svh)]'}`}
          style={{ width: small ? 'var(--pw)' : 'calc(var(--pw) * 2)', height: small ? 'calc(var(--ph) * 2)' : 'var(--ph)', perspective: 1500 }}
        >
          <motion.div style={{ rotateX: rx, rotateY: ry }} className="size-full transform-3d">
            <div
              className="relative size-full transform-3d transition-transform duration-1000 ease-settle"
              style={{ transform: `${small ? `translateY(${shift})` : `translateX(${shift})`} rotateX(${small ? 0 : 24}deg) rotateZ(${open ? 0 : -4}deg)` }}
            >
              {/* back cover, a little larger than the pages */}
              <div className={`absolute rounded-md bg-[#0d251f] ${PLACE[bind]}`} style={{ transform: 'translateZ(-14px) scale(1.035)', boxShadow: '0 40px 60px -18px rgb(10 25 20 / 0.6)' }} />
              <div
                className={`absolute rounded-md bg-[#0d251f] transition-opacity duration-500 ${{ ltr: 'top-0 left-0 h-full w-1/2', rtl: 'top-0 right-0 h-full w-1/2', up: 'top-0 left-0 h-1/2 w-full' }[bind]} ${open ? 'delay-700' : 'opacity-0'}`}
                style={{ transform: 'translateZ(-14px) scale(1.035)', boxShadow: '0 40px 60px -18px rgb(10 25 20 / 0.6)' }}
              />
              {/* the block of pages underneath */}
              <div className={`absolute ${PLACE[bind]}`} style={{ background: PAPER, transform: 'translateZ(-5px)', boxShadow: EDGES }} />
              {leaves.map((leaf, i) => (
                <Leaf key={`${bind}-${i}`} index={i} total={leaves.length} turned={i < open} bind={bind} front={leaf.front} back={leaf.back} instant={reduce} />
              ))}

              {/* the chapter's surface floats above its opener */}
              <div
                className={`pointer-events-none absolute transition duration-700 ease-settle ${open ? 'delay-500' : 'scale-50 opacity-0'}`}
                style={{
                  width: px(small ? 0.5 : 0.98),
                  height: px(small ? 0.5 : 0.98),
                  left: small ? '46%' : bind === 'rtl' ? `calc(100% - var(--pw) * 0.99)` : px(0.01),
                  top: small ? '12%' : '22%',
                  translate: '0 0 70px',
                  filter: 'drop-shadow(0 26px 18px rgb(8 20 16 / 0.45))',
                }}
              >
                <Model3D form={CATEGORY_FORM[cats[Math.max(0, open - 1)]].form} turnable={false} className="size-full" />
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-14 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(-1)} disabled={open === 0} aria-label={t('home.prev')} className="key size-11">
            <ChevronLeft className="size-6 rtl:-scale-x-100" aria-hidden="true" />
          </button>
          {!reduce && (
            <button type="button" onClick={() => setAuto((a) => !a)} aria-label={auto ? t('lab.pause') : t('lab.play')} className="key size-11">
              {auto ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5" aria-hidden="true" />}
            </button>
          )}
          <button type="button" onClick={() => go(1)} disabled={open === last} aria-label={t('home.next')} className="key size-11">
            <ChevronRight className="size-6 rtl:-scale-x-100" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
