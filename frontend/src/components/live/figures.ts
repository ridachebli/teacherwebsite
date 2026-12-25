import { network, sorting } from './csFigures'

/**
 * Small, honest simulations, one per topic. Each factory returns a frame
 * function: it advances by dt seconds and draws itself on a 2D canvas.
 */
export interface FigureEnv {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  /** Pointer in canvas pixels, or null when nobody is touching the figure. */
  pointer: { x: number; y: number } | null
  ink: string
  accent: string
  paper: string
}
export interface Figure {
  frame: (env: FigureEnv, dt: number) => void
  press?: (env: FigureEnv) => void
}

const TAU = Math.PI * 2
const FONT = '"STIX Two Text Variable", sans-serif'
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

function label(e: FigureEnv, text: string, x: number, y: number) {
  const size = Math.max(15, Math.min(26, e.w * 0.034))
  e.ctx.font = `500 ${size}px ${FONT}`
  e.ctx.fillStyle = e.ink
  e.ctx.textAlign = 'left'
  e.ctx.fillText(text, x, y)
}

/** Calculus: a tangent slides on f, its slope is plotted live as f′. */
function calculus(): Figure {
  let t = 0
  let u = 0.3
  const f = (x: number) => Math.sin(x * 5.2) * 0.55 + Math.sin(x * 11 + 1) * 0.16
  const df = (x: number) => 5.2 * Math.cos(x * 5.2) * 0.55 + 11 * Math.cos(x * 11 + 1) * 0.16
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      t += dt
      const aim = e.pointer ? e.pointer.x / w : 0.5 + 0.42 * Math.sin(t * 0.55)
      u = lerp(u, Math.min(0.97, Math.max(0.03, aim)), 1 - Math.pow(0.0015, dt))
      const mid = h * 0.36
      const amp = h * 0.32
      const base = h * 0.82
      const Y = (v: number) => mid - f(v) * amp
      const thick = Math.max(4, w * 0.008)

      // area under f, up to the point
      ctx.globalAlpha = 0.22
      ctx.fillStyle = e.accent
      ctx.beginPath()
      ctx.moveTo(0, mid)
      for (let v = 0; v <= u; v += 0.006) ctx.lineTo(v * w, Y(v))
      ctx.lineTo(u * w, mid)
      ctx.fill()

      // axes
      ctx.strokeStyle = e.ink
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, mid)
      ctx.lineTo(w, mid)
      ctx.moveTo(0, base)
      ctx.lineTo(w, base)
      ctx.stroke()
      ctx.globalAlpha = 1

      // f
      ctx.lineWidth = thick
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (let v = 0; v <= 1.001; v += 0.005) ctx.lineTo(v * w, Y(v))
      ctx.stroke()

      // f′ revealed so far
      ctx.strokeStyle = e.accent
      ctx.beginPath()
      for (let v = 0; v <= u; v += 0.005) ctx.lineTo(v * w, base - df(v) * h * 0.03)
      ctx.stroke()

      // tangent
      const slope = (-df(u) * amp) / w
      const reach = (w * 0.17) / Math.hypot(1, slope)
      ctx.beginPath()
      ctx.moveTo(u * w - reach, Y(u) - reach * slope)
      ctx.lineTo(u * w + reach, Y(u) + reach * slope)
      ctx.stroke()
      dot(ctx, u * w, Y(u), Math.max(9, w * 0.016), e.ink)
      dot(ctx, u * w, base - df(u) * h * 0.03, Math.max(7, w * 0.012), e.accent)
      label(e, `f′(x) = ${df(u).toFixed(1)}`, 12, h * 0.68)
    },
  }
}

/** Trigonometry: the unit circle unrolls into a sine wave. */
function trigonometry(): Figure {
  let a = 0
  let trail: number[] = []
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      const r = Math.min(w * 0.2, h * 0.36)
      const cx = r + w * 0.05
      const cy = h / 2
      if (e.pointer && e.pointer.x < cx + r * 1.5) {
        const target = Math.atan2(cy - e.pointer.y, e.pointer.x - cx)
        const diff = ((((target - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI
        a += diff * (1 - Math.pow(0.001, dt))
      } else {
        a += dt * 1.25
      }
      const px = cx + r * Math.cos(a)
      const py = cy - r * Math.sin(a)
      const x0 = cx + r + w * 0.08
      const thick = Math.max(4, w * 0.007)
      trail.unshift(Math.sin(a))
      trail = trail.slice(0, Math.ceil((w - x0) / 2.4))

      ctx.strokeStyle = e.ink
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = thick
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, TAU)
      ctx.stroke()

      ctx.globalAlpha = 0.25
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx - r, cy)
      ctx.lineTo(w, cy)
      ctx.moveTo(cx, cy - r)
      ctx.lineTo(cx, cy + r)
      ctx.stroke()
      ctx.fillStyle = e.accent
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(px, cy)
      ctx.lineTo(px, py)
      ctx.fill()
      ctx.globalAlpha = 1

      ctx.lineWidth = thick
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(px, py)
      ctx.stroke()
      ctx.strokeStyle = e.accent
      ctx.beginPath()
      ctx.moveTo(px, cy)
      ctx.lineTo(px, py)
      ctx.stroke()
      ctx.beginPath()
      trail.forEach((v, i) => ctx.lineTo(x0 + i * 2.4, cy - v * r))
      ctx.stroke()
      ctx.setLineDash([3, 9])
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(x0, py)
      ctx.stroke()
      ctx.setLineDash([])
      dot(ctx, px, py, Math.max(9, w * 0.016), e.ink)
      dot(ctx, x0, py, Math.max(7, w * 0.012), e.accent)

      const deg = Math.round((((a % TAU) + TAU) % TAU) * (180 / Math.PI))
      label(e, `sin ${deg}° = ${Math.sin(a).toFixed(2)}`, x0, Math.max(28, cy - r - 14))
    },
  }
}

/** Probability: a Galton board. Each peg is a coin toss; the pile is a bell. */
function galton(): Figure {
  const ROWS = 7
  let balls: { row: number; col: number; k: number; dir: number; spout: number }[] = []
  let bins = Array<number>(ROWS + 1).fill(0)
  let clock = 0
  let total = 0
  let spout = 0
  const ideal = Array.from({ length: ROWS + 1 }, (_, k) => {
    let c = 1
    for (let i = 0; i < k; i++) c = (c * (ROWS - i)) / (i + 1)
    return c / 2 ** ROWS
  })
  const toss = () => (Math.random() < 0.5 ? 0 : 1)
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      const gx = Math.min(w / (ROWS + 2), h / 9)
      const top = h * 0.1
      const gy = (h * 0.46) / ROWS
      const base = h * 0.96
      const X = (row: number, col: number) => w / 2 + (col - row / 2) * gx
      const Y = (row: number) => top + row * gy
      const aim = e.pointer ? Math.max(-1.5, Math.min(1.5, (e.pointer.x - w / 2) / gx)) : 0
      spout = lerp(spout, aim, 1 - Math.pow(0.01, dt))
      clock += dt
      while (clock > 0.24) {
        clock -= 0.24
        balls.push({ row: 0, col: 0, k: 0, dir: toss(), spout })
      }

      const r = Math.max(2.5, gx * 0.1)
      ctx.globalAlpha = 0.55
      for (let i = 0; i < ROWS; i++) for (let j = 0; j <= i; j++) dot(ctx, X(i, j), Y(i) + gy * 0.4, r * 0.8, e.ink)
      ctx.globalAlpha = 1

      const maxH = h * 0.36
      const peak = Math.max(12, ...bins)
      ctx.fillStyle = e.accent
      bins.forEach((n, i) => {
        const bh = (n / peak) * maxH
        ctx.beginPath()
        ctx.roundRect(X(ROWS, i) - gx * 0.42, base - bh, gx * 0.84, bh, [gx * 0.18, gx * 0.18, 0, 0])
        ctx.fill()
      })
      if (total > 20) {
        ctx.strokeStyle = e.ink
        ctx.lineWidth = Math.max(3, w * 0.006)
        ctx.lineJoin = 'round'
        ctx.beginPath()
        ideal.forEach((v, i) => ctx.lineTo(X(ROWS, i), base - ((v * total) / peak) * maxH))
        ctx.stroke()
      }

      balls = balls.filter((b) => {
        b.k += dt * 5
        const x = lerp(X(b.row, b.col), X(b.row + 1, b.col + b.dir), b.k) + b.spout * gx * Math.max(0, 1 - b.row / 2)
        dot(ctx, x, Y(b.row) + gy * b.k * b.k, r * 1.35, e.ink)
        if (b.k < 1) return true
        b.col += b.dir
        b.row++
        b.k = 0
        b.dir = toss()
        if (b.row < ROWS) return true
        bins[b.col]++
        total++
        return false
      })
      if (total > 900) {
        bins = bins.map((n) => n * 0.25)
        total *= 0.25
      }

      ctx.strokeStyle = e.ink
      ctx.lineWidth = 4
      const sx = w / 2 + spout * gx
      ctx.beginPath()
      ctx.moveTo(sx - gx, 4)
      ctx.lineTo(sx - gx * 0.35, top - 4)
      ctx.moveTo(sx + gx, 4)
      ctx.lineTo(sx + gx * 0.35, top - 4)
      ctx.stroke()
      label(e, `n = ${Math.round(total)}`, 12, 28)
    },
  }
}

/** Mechanics: a double pendulum (RK4), leaving its chaotic trail behind. */
function mechanics(): Figure {
  const G = 9.81
  let s = [2.1, 2.6, 0, 0]
  let trail: { x: number; y: number }[] = []
  const deriv = ([a, b, wa, wb]: number[]) => {
    const d = a - b
    const den = 3 - Math.cos(2 * d)
    return [
      wa,
      wb,
      (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (wb * wb + wa * wa * Math.cos(d))) / den,
      (2 * Math.sin(d) * (2 * wa * wa + 2 * G * Math.cos(a) + wb * wb * Math.cos(d))) / den,
    ]
  }
  const step = (dt: number) => {
    const add = (k: number[], m: number) => s.map((v, i) => v + k[i] * m)
    const k1 = deriv(s)
    const k2 = deriv(add(k1, dt / 2))
    const k3 = deriv(add(k2, dt / 2))
    const k4 = deriv(add(k3, dt))
    s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
  }
  return {
    press(e) {
      const a = e.pointer ? Math.atan2(e.pointer.x - e.w / 2, e.pointer.y - e.h * 0.46) : 2
      s = [a, a + 0.4, 0, 0]
      trail = []
    },
    frame(e, dt) {
      const { ctx, w, h } = e
      for (let i = 0; i < 6; i++) step((dt * 1.1) / 6)
      const L = Math.min(w, h) * 0.235
      const ox = w / 2
      const oy = h * 0.46
      const x1 = ox + L * Math.sin(s[0])
      const y1 = oy + L * Math.cos(s[0])
      const x2 = x1 + L * Math.sin(s[1])
      const y2 = y1 + L * Math.cos(s[1])
      trail.push({ x: x2 / w, y: y2 / h })
      if (trail.length > 260) trail.shift()
      ctx.lineCap = 'round'
      ctx.strokeStyle = e.accent
      for (let i = 1; i < trail.length; i++) {
        const k = i / trail.length
        ctx.globalAlpha = k
        ctx.lineWidth = 1 + k * w * 0.011
        ctx.beginPath()
        ctx.moveTo(trail[i - 1].x * w, trail[i - 1].y * h)
        ctx.lineTo(trail[i].x * w, trail[i].y * h)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.strokeStyle = e.ink
      ctx.lineWidth = Math.max(5, w * 0.009)
      ctx.beginPath()
      ctx.moveTo(ox, oy)
      ctx.lineTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      dot(ctx, ox, oy, Math.max(6, w * 0.01), e.ink)
      dot(ctx, x1, y1, Math.max(12, w * 0.024), e.ink)
      dot(ctx, x2, y2, Math.max(14, w * 0.03), e.accent)
    },
  }
}

/** Electromagnetism: field needles of two charges, plus your pointer. */
function field(): Figure {
  let t = 0
  let q = { x: 0.5, y: 0.5 }
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      t += dt
      const aim = e.pointer
        ? { x: e.pointer.x / w, y: e.pointer.y / h }
        : { x: 0.5 + 0.3 * Math.cos(t * 0.6), y: 0.5 + 0.3 * Math.sin(t * 0.9) }
      const k = 1 - Math.pow(0.002, dt)
      q = { x: lerp(q.x, aim.x, k), y: lerp(q.y, aim.y, k) }
      const charges = [
        { x: w * 0.22, y: h * 0.5, q: 1 },
        { x: w * 0.78, y: h * 0.5, q: -1 },
        { x: q.x * w, y: q.y * h, q: 1.5 },
      ]
      const gap = Math.max(32, Math.min(w, h) / 8.5)
      const thick = Math.max(2, gap * 0.06)
      ctx.lineCap = 'round'
      ctx.lineWidth = thick
      // whole cells only, so no needle is cut at the edge
      const gx = w / Math.floor(w / gap)
      const gy = h / Math.floor(h / gap)
      for (let x = gx / 2; x < w; x += gx) {
        for (let y = gy / 2; y < h; y += gy) {
          if (charges.some((c) => Math.hypot(x - c.x, y - c.y) < gap * 0.95)) continue
          let ex = 0
          let ey = 0
          for (const c of charges) {
            const dx = x - c.x
            const dy = y - c.y
            const d2 = dx * dx + dy * dy + 80
            const m = c.q / (d2 * Math.sqrt(d2))
            ex += dx * m
            ey += dy * m
          }
          const mag = Math.hypot(ex, ey) || 1e-9
          const n = Math.min(1, Math.pow(mag * w * h * 0.12, 0.45))
          const len = gap * (0.1 + 0.18 * n)
          const ux = (ex / mag) * len
          const uy = (ey / mag) * len
          const color = n > 0.62 ? e.accent : e.ink
          ctx.globalAlpha = 0.35 + 0.65 * n
          ctx.strokeStyle = color
          ctx.beginPath()
          ctx.moveTo(x - ux, y - uy)
          ctx.lineTo(x + ux, y + uy)
          ctx.stroke()
          dot(ctx, x + ux, y + uy, thick * 1.25, color)
        }
      }
      ctx.globalAlpha = 1
      const R = Math.max(15, gap * 0.4)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `500 ${R * 1.5}px ${FONT}`
      for (const c of charges) {
        dot(ctx, c.x, c.y, R + 5, e.paper)
        dot(ctx, c.x, c.y, R, c.q > 0 ? e.accent : e.ink)
        ctx.fillStyle = e.paper
        ctx.fillText(c.q > 0 ? '+' : '−', c.x, c.y + R * 0.06)
      }
      ctx.textBaseline = 'alphabetic'
    },
  }
}

/** Thermodynamics: gas under a piston. Hotter gas moves faster and lifts it. */
function gas(): Figure {
  let t = 0
  let temp = 300
  let lid = 0.4
  const ps = Array.from({ length: 40 }, () => {
    const a = Math.random() * TAU
    const v = 0.5 + Math.random()
    return { x: Math.random(), y: 0.5 + Math.random() * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v }
  })
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      t += dt
      const aim = e.pointer ? 120 + (1 - e.pointer.y / h) * 780 : 460 + 300 * Math.sin(t * 0.7)
      temp = lerp(temp, aim, 1 - Math.pow(0.05, dt))
      lid = lerp(lid, 0.68 - (temp / 900) * 0.55, 1 - Math.pow(0.12, dt))
      const pad = w * 0.08
      const bw = w - pad * 2
      const floor = h * 0.95
      const speed = Math.sqrt(temp / 300) * 0.42
      const r = Math.max(5, w * 0.011)
      const side = r / bw
      const roof = lid + (r * 2.4) / h
      const ground = (floor - r) / h
      // molecules bounce off each other, so they never pile up
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const a = ps[i]
          const b = ps[j]
          const dx = (b.x - a.x) * bw
          const dy = (b.y - a.y) * h
          const d = Math.hypot(dx, dy) || 1
          if (d > r * 2.6) continue
          const nx = dx / d
          const ny = dy / d
          const along = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (along < 0) {
            a.vx += along * nx
            a.vy += along * ny
            b.vx -= along * nx
            b.vy -= along * ny
          }
          const push = (r * 2.6 - d) / 2
          a.x -= (nx * push) / bw
          a.y -= (ny * push) / h
          b.x += (nx * push) / bw
          b.y += (ny * push) / h
        }
      }
      for (const p of ps) {
        p.x += p.vx * speed * dt
        p.y += p.vy * speed * dt * (w / h)
        if (p.x < side) p.vx = Math.abs(p.vx)
        if (p.x > 1 - side) p.vx = -Math.abs(p.vx)
        if (p.y < roof) p.vy = Math.abs(p.vy)
        if (p.y > ground) p.vy = -Math.abs(p.vy)
        p.x = Math.min(1 - side, Math.max(side, p.x))
        p.y = Math.min(ground, Math.max(roof, p.y))
        const fast = Math.hypot(p.vx, p.vy) * speed > 0.5
        dot(ctx, pad + p.x * bw, p.y * h, r, fast ? e.accent : e.ink)
      }
      ctx.strokeStyle = e.ink
      ctx.lineWidth = Math.max(6, w * 0.011)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(pad, h * 0.06)
      ctx.lineTo(pad, floor)
      ctx.lineTo(w - pad, floor)
      ctx.lineTo(w - pad, h * 0.06)
      ctx.stroke()
      ctx.fillStyle = e.ink
      ctx.beginPath()
      ctx.roundRect(pad + 8, lid * h - r * 1.4, bw - 16, r * 2.8, r)
      ctx.fill()
      ctx.fillRect(w / 2 - r * 0.7, 0, r * 1.4, lid * h)
      label(e, `T = ${Math.round(temp)} K`, pad + 22, Math.max(34, h * 0.09))
    },
  }
}

/** Closing scene: every dot falls toward the centre and keeps missing it. */
function swarm(): Figure {
  const M = 0.16
  // circular orbits, wide enough to leave the text in the middle clear
  const ps = Array.from({ length: 84 }, (_, i) => {
    const a = Math.random() * TAU
    const d = 0.78 + Math.random() * 0.75
    const v = Math.sqrt(M / d)
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, vx: -Math.sin(a) * v, vy: Math.cos(a) * v, d, r: 2 + (i % 5) * 1.4 }
  })
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      const u = Math.min(w, h * 1.6) / 2
      const mx = e.pointer ? (e.pointer.x - w / 2) / u : 0
      const my = e.pointer ? (e.pointer.y - h / 2) / u : 0
      ctx.lineCap = 'round'
      ps.forEach((p, i) => {
        const pull = (x: number, y: number, m: number) => {
          const dx = x - p.x
          const dy = y - p.y
          const d2 = dx * dx + dy * dy + 0.03
          const f = m / (d2 * Math.sqrt(d2))
          p.vx += dx * f * dt
          p.vy += dy * f * dt
        }
        pull(0, 0, M)
        if (e.pointer) {
          pull(mx, my, 0.1)
        } else {
          // left alone, every dot eases back to its own circle
          const r = Math.hypot(p.x, p.y) || 1
          const vc = Math.sqrt(M / p.d)
          const back = (p.d - r) * 0.5
          p.vx += ((-p.y / r) * vc + (p.x / r) * back - p.vx) * dt * 0.9
          p.vy += ((p.x / r) * vc + (p.y / r) * back - p.vy) * dt * 0.9
        }
        const v = Math.hypot(p.vx, p.vy)
        const cap = v > 1.6 ? 1.6 / v : 1
        p.vx *= cap
        p.vy *= cap
        // a soft leash keeps escapees in the picture
        if (Math.hypot(p.x, p.y) > 1.7) {
          p.vx -= p.x * dt * 0.8
          p.vy -= p.y * dt * 0.8
        }
        p.x += p.vx * dt
        p.y += p.vy * dt
        const x = w / 2 + p.x * u
        const y = h / 2 + p.y * u
        const color = i % 3 ? e.ink : e.accent
        ctx.strokeStyle = color
        ctx.lineWidth = p.r * 1.5
        ctx.beginPath()
        ctx.moveTo(x - p.vx * u * 0.07, y - p.vy * u * 0.07)
        ctx.lineTo(x, y)
        ctx.stroke()
      })
    },
  }
}

export const FIGURES: Record<string, () => Figure> = {
  'algebra-calculus': calculus,
  'geometry-trigonometry': trigonometry,
  'statistics-probability': galton,
  'classical-mechanics': mechanics,
  electromagnetism: field,
  thermodynamics: gas,
  'network-basics': network,
  algorithms: sorting,
  swarm,
}
