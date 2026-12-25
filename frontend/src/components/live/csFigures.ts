import type { Figure, FigureEnv } from './figures'

const TAU = Math.PI * 2
const FONT = '"STIX Two Text Variable", sans-serif'

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}
function text(e: FigureEnv, s: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left', fill = e.ink) {
  e.ctx.font = `500 ${size}px ${FONT}`
  e.ctx.textAlign = align
  e.ctx.fillStyle = fill
  e.ctx.fillText(s, x, y)
}

// x, y in 0..1. Node 0 sends, the last node receives, the rest are routers.
const NODES = [
  [0.08, 0.52], [0.28, 0.2], [0.26, 0.52], [0.3, 0.85], [0.5, 0.36],
  [0.5, 0.7], [0.7, 0.16], [0.73, 0.52], [0.7, 0.86], [0.92, 0.5],
]
const LINKS = [
  [0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5], [1, 6],
  [4, 5], [4, 7], [5, 7], [5, 8], [4, 6], [6, 9], [7, 9], [8, 9],
]
const LAST = NODES.length - 1
const cost = (a: number, b: number) => Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1])

/** Dijkstra from every node to the receiver: next[i] is the best next hop. */
function routes(down: number) {
  const dist = NODES.map((_, i) => (i === LAST ? 0 : Infinity))
  const next = NODES.map(() => -1)
  const open = new Set(NODES.keys())
  open.delete(down)
  while (open.size) {
    const u = [...open].reduce((a, b) => (dist[a] <= dist[b] ? a : b))
    open.delete(u)
    for (const [a, b] of LINKS) {
      const v = a === u ? b : b === u ? a : -1
      if (v < 0 || !open.has(v)) continue
      const d = dist[u] + cost(u, v)
      if (d < dist[v]) {
        dist[v] = d
        next[v] = u
      }
    }
  }
  return next
}

/** Networks: packets take the shortest path and re-route around a dead router. */
export function network(): Figure {
  let clock = 0
  let spawn = 0
  let down = -1
  let next = routes(-1)
  let packets: { at: number; to: number; k: number }[] = []
  return {
    frame(e, dt) {
      const { ctx, w, h } = e
      const X = (i: number) => NODES[i][0] * w
      const Y = (i: number) => NODES[i][1] * h
      const R = Math.max(9, Math.min(w, h) * 0.036)
      clock += dt

      // The pointer unplugs a router. Left alone, one fails every few seconds.
      let broken = -1
      if (e.pointer) {
        for (let i = 1; i < LAST; i++) if (Math.hypot(X(i) - e.pointer.x, Y(i) - e.pointer.y) < R * 2.4) broken = i
      } else if (clock % 5 > 2.4) {
        broken = [4, 7, 2, 1][Math.floor(clock / 5) % 4]
      }
      if (broken !== down) {
        down = broken
        next = routes(down)
        packets = packets.filter((p) => p.at !== down && p.to !== down)
      }

      ctx.lineCap = 'round'
      for (const [a, b] of LINKS) {
        const dead = a === down || b === down
        ctx.globalAlpha = dead ? 0.12 : 0.35
        ctx.strokeStyle = e.ink
        ctx.lineWidth = Math.max(3, w * 0.005)
        ctx.beginPath()
        ctx.moveTo(X(a), Y(a))
        ctx.lineTo(X(b), Y(b))
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // the route in use
      let hops = 0
      ctx.strokeStyle = e.accent
      ctx.lineWidth = Math.max(6, w * 0.012)
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(X(0), Y(0))
      for (let i = next[0]; i >= 0; i = next[i]) {
        ctx.lineTo(X(i), Y(i))
        hops++
      }
      ctx.stroke()

      spawn += dt
      if (spawn > 0.7 && next[0] >= 0) {
        spawn = 0
        packets.push({ at: 0, to: next[0], k: 0 })
      }
      const box = R * 0.8
      packets = packets.filter((p) => {
        p.k += (dt * 0.42) / cost(p.at, p.to)
        if (p.k >= 1) {
          if (p.to === LAST || next[p.to] < 0) return false
          p.at = p.to
          p.to = next[p.at]
          p.k = 0
        }
        const x = X(p.at) + (X(p.to) - X(p.at)) * p.k
        const y = Y(p.at) + (Y(p.to) - Y(p.at)) * p.k
        ctx.fillStyle = e.ink
        ctx.beginPath()
        ctx.roundRect(x - box / 2, y - box / 2, box, box, box * 0.28)
        ctx.fill()
        return true
      })

      NODES.forEach((_, i) => {
        const end = i === 0 || i === LAST
        const r = end ? R * 1.5 : R
        if (i === down) {
          ctx.strokeStyle = e.ink
          ctx.lineWidth = Math.max(4, w * 0.007)
          const d = R * 0.8
          ctx.beginPath()
          ctx.moveTo(X(i) - d, Y(i) - d)
          ctx.lineTo(X(i) + d, Y(i) + d)
          ctx.moveTo(X(i) + d, Y(i) - d)
          ctx.lineTo(X(i) - d, Y(i) + d)
          ctx.stroke()
          return
        }
        disc(ctx, X(i), Y(i), r, e.ink)
        if (end) text(e, i ? 'B' : 'A', X(i), Y(i) + r * 0.36, r, 'center', e.paper)
        else disc(ctx, X(i), Y(i), r * 0.42, e.paper)
      })
      text(e, `hops = ${hops}`, 12, 28, Math.max(15, Math.min(26, w * 0.034)))
    },
  }
}

type Step = { a: number[]; i: number; j: number }

function bubble(input: number[]) {
  const a = [...input]
  const steps: Step[] = []
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
        swapped = true
      }
      steps.push({ a: [...a], i, j: i + 1 })
    }
    if (!swapped) break
  }
  return steps
}

function quick(input: number[]) {
  const a = [...input]
  const steps: Step[] = []
  const sort = (lo: number, hi: number) => {
    if (lo >= hi) return
    const mid = (lo + hi) >> 1
    ;[a[mid], a[hi]] = [a[hi], a[mid]]
    let p = lo
    for (let i = lo; i < hi; i++) {
      if (a[i] < a[hi]) {
        ;[a[i], a[p]] = [a[p], a[i]]
        p++
      }
      steps.push({ a: [...a], i, j: hi })
    }
    ;[a[p], a[hi]] = [a[hi], a[p]]
    steps.push({ a: [...a], i: p, j: hi })
    sort(lo, p - 1)
    sort(p + 1, hi)
  }
  sort(0, a.length - 1)
  return steps
}

/** Algorithms: bubble sort and quicksort race on the same shuffled list. */
export function sorting(): Figure {
  const N = 16
  let lanes: { name: string; steps: Step[] }[] = []
  let at = 0
  let rest = 0
  const shuffle = () => {
    const a = Array.from({ length: N }, (_, i) => i + 1)
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    lanes = [
      { name: 'O(n²)', steps: bubble(a) },
      { name: 'O(n log n)', steps: quick(a) },
    ]
    at = 0
    rest = 0
  }
  shuffle()
  return {
    press: shuffle,
    frame(e, dt) {
      const { ctx, w, h } = e
      at += dt * 15
      if (at > lanes[0].steps.length) rest += dt
      if (rest > 2.4) shuffle()

      const size = Math.max(15, Math.min(26, w * 0.034))
      const laneH = h / 2
      const gap = w / N
      lanes.forEach((lane, l) => {
        const n = Math.min(lane.steps.length, Math.floor(at) + 1)
        const { a, i, j } = lane.steps[n - 1]
        const done = n === lane.steps.length
        const base = laneH * (l + 1) - (l ? 4 : 14)
        const room = Math.max(N, laneH - size * 2.1 - (l ? 4 : 14))
        a.forEach((v, x) => {
          const bh = (v / N) * room
          const hot = done || x === i || x === j
          ctx.globalAlpha = hot ? 1 : 0.72
          ctx.fillStyle = hot ? e.accent : e.ink
          ctx.beginPath()
          ctx.roundRect(x * gap + gap * 0.19, base - bh, gap * 0.62, bh, Math.min(gap * 0.16, bh / 2))
          ctx.fill()
        })
        ctx.globalAlpha = 1
        text(e, lane.name, 4, laneH * l + size * 1.2, size)
        text(e, done ? `${n} ✓` : `${n}`, w - 4, laneH * l + size * 1.2, size, 'right')
      })
    },
  }
}
