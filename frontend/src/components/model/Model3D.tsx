import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, type PointerEvent } from 'react'
import type { Form } from './forms'
import type { ModelScene } from './scene'

interface Props {
  form: Form
  /** Can be turned by dragging. */
  turnable?: boolean
  className?: string
}

/** A live 3D study object. three.js loads on its own, after the page is readable. */
export function Model3D({ form, turnable = true, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ModelScene | null>(null)
  const wanted = useRef(form)
  const grip = useRef<{ x: number; y: number } | null>(null)
  const reduce = useReducedMotion() ?? false

  useEffect(() => {
    wanted.current = form
    scene.current?.show(form)
  }, [form])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !('WebGLRenderingContext' in window)) return
    let dead = false
    let visible = false
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      scene.current?.run(visible)
    })
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'mouse') scene.current?.lean((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    void import('./scene')
      .then(({ createModel }) => {
        if (dead) return
        scene.current = createModel(canvas, wanted.current, reduce)
        canvas.style.opacity = '1'
        io.observe(canvas)
        window.addEventListener('pointermove', onMove)
      })
      .catch(() => {
        /* no WebGL: the page is complete without the model */
      })
    return () => {
      dead = true
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      scene.current?.destroy()
      scene.current = null
    }
  }, [reduce])

  const hold = (e: PointerEvent<HTMLCanvasElement>) => {
    grip.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!grip.current) return
    scene.current?.spin(e.clientX - grip.current.x, e.pointerType === 'mouse' ? e.clientY - grip.current.y : 0)
    grip.current = { x: e.clientX, y: e.clientY }
  }
  const drop = () => {
    grip.current = null
    scene.current?.release()
  }

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`opacity-0 transition-opacity duration-1000 ${turnable ? 'cursor-grab touch-pan-y active:cursor-grabbing' : 'pointer-events-none'} ${className}`}
      {...(turnable && { onPointerDown: hold, onPointerMove: drag, onPointerUp: drop, onPointerCancel: drop })}
    />
  )
}
