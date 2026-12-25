import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useTheme } from '../../lib/theme'
import { FIGURES, type FigureEnv } from './figures'

interface Props {
  slug: string
  /** CSS custom property used as the highlight colour, e.g. "--pop-coral" */
  accent: string
  paused?: boolean
  /** Listen on the parent element, for figures that sit behind content. */
  listenOnParent?: boolean
  className?: string
}

/** Runs one simulation on a canvas. Sleeps off screen, follows the pointer. */
export function LiveFigure({ slug, accent, paused = false, listenOnParent = false, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const reduce = useReducedMotion()
  const { theme } = useTheme()

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const figure = (FIGURES[slug] ?? FIGURES['geometry-trigonometry'])()
    const css = getComputedStyle(canvas)
    const color = (name: string) => css.getPropertyValue(name).trim()
    const env: FigureEnv = { ctx, w: 1, h: 1, pointer: null, ink: color('--ink'), accent: color(accent), paper: color('--surface') }
    let raf = 0
    let last = 0
    let visible = false

    const paint = (dt: number) => {
      if (env.w < 2) return // not measured yet
      ctx.clearRect(0, 0, env.w, env.h)
      figure.frame(env, dt)
    }
    const size = () => {
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.direction = 'ltr' // resizing resets it; formulas stay left to right
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      env.w = width
      env.h = height
      // without motion, show a frame that already has something to say
      if (reduce) for (let i = 0; i < 260; i++) paint(1 / 60)
      else paint(0)
    }
    const tick = (now: number) => {
      // a frame can be stamped slightly before the loop was started
      const dt = Math.max(0, Math.min(0.033, (now - last) / 1000))
      last = now
      if (!pausedRef.current) paint(dt)
      raf = requestAnimationFrame(tick)
    }
    const ro = new ResizeObserver(size)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && !reduce) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(canvas)

    const target = (listenOnParent && canvas.parentElement) || canvas
    const move = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      env.pointer = { x: ev.clientX - r.left, y: ev.clientY - r.top }
    }
    const leave = () => {
      env.pointer = null
    }
    const down = (ev: PointerEvent) => {
      move(ev)
      figure.press?.(env)
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerdown', down)
    target.addEventListener('pointerleave', leave)
    target.addEventListener('pointercancel', leave)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerdown', down)
      target.removeEventListener('pointerleave', leave)
      target.removeEventListener('pointercancel', leave)
    }
  }, [slug, accent, reduce, theme, listenOnParent])

  return <canvas ref={ref} aria-hidden="true" className={`block touch-pan-y ${className}`} />
}
