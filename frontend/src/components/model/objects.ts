import {
  BackSide,
  BoxGeometry,
  type BufferAttribute,
  type BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Form } from './forms'

/** An object standing on y = 0, posed for any moment t (seconds). */
export interface Prop {
  group: Group
  pose: (t: number) => void
}
interface Entry {
  make: () => Prop
  /** Resting angles towards the viewer, and the height of the point the camera looks at. */
  yaw: number
  tilt: number
  middle: number
  scale: number
  /** The moment shown when animations are switched off. */
  still: number
}

const TAU = Math.PI * 2
const PAPER = '#f6f0e0'
const IVORY = '#ece3cd'
const CLAY = '#c9714c'
const BUTTER = '#e2b65a'
const BLUE = '#5b8ea8'
const MINT = '#7fb59b'
const INK = '#1c2f2a'
const WOOD = '#d9b27c'

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => {
  const k = clamp(x)
  return k * k * (3 - 2 * k)
}

const mat = (color: string, roughness = 0.6, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness })
const steel = () => mat('#d5dad8', 0.22, 0.95)
const brass = () => mat('#dcb35c', 0.3, 0.85)

function mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
const box = (w: number, h: number, d: number, r: number, material: Material, x = 0, y = 0, z = 0) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), material, x, y, z)
const rod = (r: number, l: number, material: Material, x = 0, y = 0, z = 0, sides = 20) => mesh(new CylinderGeometry(r, r, l, sides), material, x, y, z)

/** A drawing used as a surface. Returns the texture and a way to draw it again. */
function sketch(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')!
  draw(c)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return {
    texture,
    redraw() {
      draw(c)
      texture.needsUpdate = true
    },
  }
}

/** A hexagonal pencil: the tip is at the origin and the body goes up. */
function pencil(color: string, length = 1.9, r = 0.085) {
  const g = new Group()
  const paint = mat(color, 0.38)
  paint.flatShading = true
  const wood = 0.27
  g.add(mesh(new ConeGeometry(r * 0.32, wood * 0.32, 20).rotateX(Math.PI), mat('#2b2b2e', 0.45), 0, wood * 0.16, 0))
  g.add(mesh(new CylinderGeometry(r * 0.96, r * 0.3, wood * 0.7, 20), mat(WOOD, 0.8), 0, wood * 0.65, 0))
  g.add(mesh(new CylinderGeometry(r, r, length, 6), paint, 0, wood + length / 2, 0))
  const top = wood + length
  g.add(rod(r * 0.98, 0.13, brass(), 0, top + 0.06, 0))
  for (const y of [0.03, 0.09]) g.add(mesh(new TorusGeometry(r * 0.98, 0.008, 8, 24).rotateX(Math.PI / 2), brass(), 0, top + y, 0))
  g.add(mesh(new CylinderGeometry(r * 0.86, r * 0.92, 0.13, 20), mat('#e39a8c', 0.85), 0, top + 0.185, 0))
  return g
}

/** A line of graphite that can be shown from one point of its length to another. */
function stroke(points: Vector3[], closed: boolean, r = 0.014) {
  const steps = 220
  const sides = 6
  const line = new Mesh(new TubeGeometry(new CatmullRomCurve3(points, closed), steps, r, sides, closed), mat('#2d4f86', 0.7))
  return {
    line,
    show(from: number, to: number) {
      const a = Math.floor(clamp(from) * steps)
      const b = Math.floor(clamp(to) * steps)
      line.geometry.setDrawRange(a * sides * 6, Math.max(0, b - a) * sides * 6)
    },
  }
}

const gridPaper = (w: number, h: number, cell: number, margin = false) =>
  sketch(w, h, (c) => {
    c.fillStyle = PAPER
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#8fb3b8'
    c.lineWidth = 3
    c.beginPath()
    for (let x = cell; x < w; x += cell) {
      c.moveTo(x, 0)
      c.lineTo(x, h)
    }
    for (let y = cell; y < h; y += cell) {
      c.moveTo(0, y)
      c.lineTo(w, y)
    }
    c.stroke()
    if (margin) {
      // the axes of the graph
      c.strokeStyle = '#5b6b66'
      c.lineWidth = 5
      c.beginPath()
      c.moveTo(cell, h / 2)
      c.lineTo(w - cell, h / 2)
      c.moveTo(cell * 2, cell)
      c.lineTo(cell * 2, h - cell)
      c.stroke()
    }
  }).texture

function notebook(): Prop {
  const g = new Group()
  const W = 2.5
  const D = 1.75
  g.add(box(W + 0.1, 0.05, D + 0.1, 0.022, mat(CLAY, 0.55), 0, 0.025, 0))
  g.add(box(W, 0.13, D, 0.02, mat(PAPER, 0.9), 0, 0.115, 0))
  const page = mesh(new PlaneGeometry(W - 0.03, D - 0.03).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: gridPaper(1200, 840, 60, true), roughness: 0.9 }), 0, 0.183, 0)
  page.castShadow = false
  g.add(page)
  // wire binding along the far edge
  const wire = steel()
  for (let i = 0; i < 19; i++) g.add(mesh(new TorusGeometry(0.1, 0.014, 8, 24).rotateY(Math.PI / 2), wire, -W / 2 + 0.13 + (i * (W - 0.26)) / 18, 0.12, -D / 2 - 0.02))

  const X = (k: number) => -0.98 + k * 2.04
  const Z = (k: number) => -Math.sin(k * TAU * 1.5) * 0.46
  const curve = stroke(Array.from({ length: 60 }, (_, i) => new Vector3(X(i / 59), 0.188, Z(i / 59))), false)
  g.add(curve.line)

  const pen = pencil(BUTTER, 1.15)
  const hand = new Group()
  pen.rotation.set(0.38, 0, -0.42)
  hand.add(pen)
  g.add(hand)

  const DRAW = 5.5
  const REST = 1.6
  const BACK = 1.5
  return {
    group: g,
    pose(t) {
      const s = t % (DRAW + REST + BACK)
      const done = smooth(s / DRAW)
      const back = smooth((s - DRAW - REST) / BACK)
      const at = done * (1 - back)
      const lift = smooth((s - DRAW) / 0.5) * (1 - smooth((s - DRAW - REST - BACK + 0.4) / 0.4))
      curve.show(back, done)
      hand.position.set(X(at), 0.19 + lift * 0.28, Z(at))
      hand.rotation.z = Math.sin(t * 3.1) * 0.025
    },
  }
}

function cradle(): Prop {
  const g = new Group()
  const metal = steel()
  const R = 0.19
  const TOP = 1.95
  const HALF = 0.42
  const drop = 1.38
  g.add(box(2.5, 0.17, 1.2, 0.06, mat('#8a5236', 0.5), 0, 0.085, 0))
  for (const z of [-HALF, HALF]) {
    // one bent rod: up, across, down
    const path = [
      [-1.08, 0.15],
      [-1.08, 1],
      [-1.08, TOP - 0.3],
      [-1.08, TOP - 0.14],
      [-1.04, TOP - 0.03],
      [-0.94, TOP],
      [-0.8, TOP],
      [0, TOP],
      [0.8, TOP],
      [0.94, TOP],
      [1.04, TOP - 0.03],
      [1.08, TOP - 0.14],
      [1.08, TOP - 0.3],
      [1.08, 1],
      [1.08, 0.15],
    ].map(([x, y]) => new Vector3(x, y, z))
    g.add(mesh(new TubeGeometry(new CatmullRomCurve3(path, false, 'centripetal'), 120, 0.035, 14), metal))
  }
  const thread = mat('#efe9da', 0.8)
  const balls = Array.from({ length: 5 }, (_, i) => {
    const pivot = new Group()
    pivot.position.set((i - 2) * R * 2.01, TOP, 0)
    pivot.add(mesh(new SphereGeometry(R, 48, 32), metal, 0, -drop, 0))
    pivot.add(rod(0.03, 0.06, metal, 0, -drop + R + 0.015, 0))
    const fall = drop - R - 0.04
    for (const side of [-1, 1]) {
      const string = rod(0.007, Math.hypot(fall, HALF), thread, 0, -fall / 2, (side * HALF) / 2, 6)
      string.rotation.x = side * Math.atan2(HALF, fall)
      pivot.add(string)
    }
    g.add(pivot)
    return pivot
  })
  return {
    group: g,
    pose(t) {
      const swing = Math.cos(t * 3) * 0.5
      balls[0].rotation.z = Math.min(0, -swing)
      balls[4].rotation.z = Math.max(0, -swing)
      // the ones in the middle barely move
      for (let i = 1; i < 4; i++) balls[i].rotation.z = -swing * 0.012
    },
  }
}

const CODE: [string, string][][] = [
  [['def ', '#e39a7c'], ['find', '#e9c877'], ['(items, x):', '#e8efe9']],
  [['    low, high = ', '#e8efe9'], ['0', '#8fc7dd'], [', len(items)', '#e8efe9']],
  [['    while ', '#e39a7c'], ['low < high:', '#e8efe9']],
  [['        mid = (low + high) // ', '#e8efe9'], ['2', '#8fc7dd']],
  [['        if ', '#e39a7c'], ['items[mid] < x:', '#e8efe9']],
  [['            low = mid + ', '#e8efe9'], ['1', '#8fc7dd']],
  [['        else', '#e39a7c'], [':', '#e8efe9']],
  [['            high = mid', '#e8efe9']],
  [['    return ', '#e39a7c'], ['low', '#e8efe9']],
]
const CODE_LENGTH = CODE.flat().reduce((n, [s]) => n + s.length, 0)

function laptop(): Prop {
  const g = new Group()
  const shell = mat('#cfd6d3', 0.35, 0.55)
  const W = 2.5
  const D = 1.65
  g.add(box(W, 0.09, D, 0.04, shell, 0, 0.065, 0))
  g.add(box(W - 0.24, 0.012, 0.8, 0.005, mat('#a9b3b0', 0.6), 0, 0.111, -0.27))
  g.add(box(0.8, 0.008, 0.46, 0.003, mat('#b9c2bf', 0.4, 0.2), 0, 0.112, 0.46))
  const keys = new InstancedMesh(new RoundedBoxGeometry(0.135, 0.03, 0.12, 2, 0.012), mat(INK, 0.6), 14 * 4 + 5)
  keys.castShadow = keys.receiveShadow = true
  const m = new Matrix4()
  let n = 0
  for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) keys.setMatrixAt(n++, m.makeTranslation(-1.014 + i * 0.156, 0.13, -0.57 + row * 0.147))
  for (const [x, w] of [[-0.93, 2], [-0.62, 1.6], [0, 5.4], [0.62, 1.6], [0.93, 2]]) keys.setMatrixAt(n++, m.makeScale(w, 1, 1).setPosition(x, 0.13, 0.018))
  g.add(keys)

  let typed = 0
  let caret = true
  const screen = sketch(1024, 640, (c) => {
    c.fillStyle = '#122722'
    c.fillRect(0, 0, 1024, 640)
    c.fillStyle = '#1c3a33'
    c.fillRect(0, 0, 1024, 52)
    ;[CLAY, BUTTER, MINT].forEach((color, i) => {
      c.fillStyle = color
      c.beginPath()
      c.arc(34 + i * 34, 26, 9, 0, TAU)
      c.fill()
    })
    c.font = '600 35px Consolas, Menlo, monospace'
    const step = c.measureText('m').width
    let left = typed
    CODE.forEach((line, row) => {
      let x = 92
      const y = 108 + row * 58
      c.fillStyle = '#5d7d74'
      c.fillText(String(row + 1), 34, y)
      for (const [text, color] of line) {
        const part = text.slice(0, Math.max(0, left))
        const last = left > 0 && left <= text.length
        left -= text.length
        c.fillStyle = color
        c.fillText(part, x, y)
        x += part.length * step
        if (last && caret) {
          c.fillStyle = BUTTER
          c.fillRect(x + 3, y - 30, 5, 38)
        }
      }
    })
  })
  const lid = new Group()
  lid.position.set(0, 0.1, -D / 2 + 0.03)
  lid.rotation.x = -0.3
  lid.add(box(W, 1.62, 0.06, 0.028, shell, 0, 0.83, 0))
  lid.add(box(W - 0.06, 1.55, 0.01, 0.004, mat('#0b1613', 0.5), 0, 0.835, 0.029))
  lid.add(new Mesh(new PlaneGeometry(W - 0.18, 1.43).translate(0, 0.84, 0.036), new MeshBasicMaterial({ map: screen.texture })))
  g.add(lid)
  const hinge = rod(0.04, W - 0.5, mat('#87918e', 0.4, 0.5), 0, 0.1, -D / 2 + 0.03)
  hinge.rotation.z = Math.PI / 2
  g.add(hinge)
  return {
    group: g,
    pose(t) {
      const s = t % (CODE_LENGTH / 17 + 3.5)
      const now = Math.min(CODE_LENGTH, 1 + Math.floor(s * 17))
      const blink = now < CODE_LENGTH || Math.floor(t * 2) % 2 === 0
      if (now === typed && blink === caret) return
      typed = now
      caret = blink
      screen.redraw()
    },
  }
}

/** A closed book lying flat, its spine towards the viewer. */
function closedBook(w: number, h: number, d: number, color: string) {
  const g = new Group()
  const cloth = mat(color, 0.62)
  const board = 0.035
  g.add(box(w, board, d, 0.015, cloth, 0, board / 2, 0))
  g.add(box(w, board, d, 0.015, cloth, 0, h - board / 2, 0))
  g.add(mesh(new BoxGeometry(w - 0.1, h - board * 2, d - 0.1), mat(PAPER, 0.95), 0, h / 2, 0))
  // rounded spine
  const spine = mesh(new CylinderGeometry(h / 2, h / 2, w, 28, 1, false, 0, Math.PI).rotateY(-Math.PI / 2).rotateZ(Math.PI / 2), cloth, 0, h / 2, d / 2 - 0.02)
  spine.scale.z = 0.42
  g.add(spine)
  const gold = brass()
  for (const x of [-0.36, -0.31, 0.31, 0.36]) {
    const band = mesh(new CylinderGeometry(h / 2 + 0.004, h / 2 + 0.004, 0.022, 28, 1, false, 0, Math.PI).rotateY(-Math.PI / 2).rotateZ(Math.PI / 2), gold, x * w, h / 2, d / 2 - 0.02)
    band.scale.z = 0.44
    g.add(band)
  }
  return g
}

function apple() {
  const g = new Group()
  const side = [[0, 0.05], [0.07, 0.015], [0.14, 0.02], [0.22, 0.09], [0.275, 0.21], [0.285, 0.31], [0.25, 0.42], [0.17, 0.48], [0.09, 0.475], [0.03, 0.43], [0, 0.41]]
  const outline = new CatmullRomCurve3(side.map(([x, y]) => new Vector3(x, y, 0))).getPoints(50).map((p) => new Vector2(Math.max(0, p.x), p.y))
  g.add(mesh(new LatheGeometry(outline, 48), mat('#c2452f', 0.28)))
  const stem = mesh(new CylinderGeometry(0.016, 0.011, 0.17, 10), mat('#5f4326', 0.8), 0.015, 0.5, 0)
  stem.rotation.z = -0.2
  g.add(stem)
  const leaf = mesh(new SphereGeometry(0.1, 20, 12), mat('#6f9f5a', 0.5), 0.12, 0.55, 0)
  leaf.scale.set(1, 0.14, 0.5)
  leaf.rotation.z = 0.35
  g.add(leaf)
  return g
}

function books(): Prop {
  const g = new Group()
  const rows = [
    [2.35, 0.36, 1.65, CLAY, 0.05],
    [2.1, 0.28, 1.5, BLUE, -0.12],
    [2.2, 0.32, 1.45, BUTTER, 0.09],
    [1.8, 0.25, 1.3, MINT, -0.2],
  ] as const
  let y = 0
  const pile = rows.map(([w, h, d, color, turn]) => {
    const b = closedBook(w, h, d, color)
    b.position.y = y
    y += h
    g.add(b)
    return { b, turn }
  })
  const fruit = apple()
  fruit.position.set(-0.38, y, 0.02)
  g.add(fruit)
  const pen = pencil(IVORY, 0.95, 0.06)
  pen.rotation.set(0, 0.35, -Math.PI / 2, 'YXZ')
  pen.position.set(-0.28, y + 0.055, 0.42)
  g.add(pen)
  return {
    group: g,
    pose(t) {
      // the bottom book stays, the rest sway very slightly, as if just put down
      pile.forEach(({ b, turn }, i) => {
        b.rotation.y = turn + Math.sin(t * 0.7 + i) * 0.018 * i
      })
    },
  }
}

const textPage = (seed: number) =>
  sketch(700, 960, (c) => {
    c.fillStyle = PAPER
    c.fillRect(0, 0, 700, 960)
    c.fillStyle = '#33473f'
    c.fillRect(90, 90, 300, 26)
    c.fillStyle = '#9aa69d'
    const lines = (y: number, n: number) => {
      for (let i = 0; i < n; i++) c.fillRect(90, y + i * 40, i === n - 1 ? 260 : 490 + ((i * 37 + seed * 53) % 30), 11)
    }
    lines(160, 5)
    lines(690, 5)
    c.lineWidth = 6
    c.strokeStyle = seed ? '#2d6f8c' : '#b85c38'
    c.fillStyle = seed ? '#cfe1e6' : '#f1d3bf'
    c.beginPath()
    if (seed) {
      c.arc(350, 510, 115, 0, TAU)
      c.moveTo(350, 510)
      c.lineTo(431, 429)
    } else {
      c.moveTo(190, 625)
      c.lineTo(500, 625)
      c.lineTo(500, 400)
      c.closePath()
    }
    c.fill()
    c.stroke()
    if (!seed) c.strokeRect(470, 595, 30, 30)
  }).texture

function openBook(): Prop {
  const g = new Group()
  const W = 1.3
  const D = 1.75
  const N = 28
  // slope of the page along its width: steep out of the spine, then flat
  const slope = (s: number) => 0.95 * Math.exp(-s * 9) - 0.13 * Math.sin(s * Math.PI)
  const profile = [new Vector2(0.012, 0.09)]
  for (let i = 0; i < N; i++) {
    const a = slope((i + 0.5) / N)
    const p = profile[i]
    profile.push(new Vector2(p.x + (Math.cos(a) * W) / N, p.y + (Math.sin(a) * W) / N))
  }
  const cloth = mat('#2f6d63', 0.6)
  const paper = mat('#efe7d2', 0.95)

  for (const side of [-1, 1]) {
    g.add(box(W + 0.06, 0.045, D + 0.12, 0.02, cloth, side * (W / 2 + 0.03), 0.0225, 0))
    const block = new Shape()
    block.moveTo(0, 0.045)
    for (const p of profile) block.lineTo(side * p.x, p.y)
    block.lineTo(side * profile[N].x, 0.045)
    block.closePath()
    const leaves = mesh(new ExtrudeGeometry(block, { depth: D, bevelEnabled: false }), paper, 0, 0, -D / 2)
    ;(leaves.material as MeshStandardMaterial).side = DoubleSide
    g.add(leaves)
  }

  /** A bendable sheet: angles gives the direction of each strip, starting at the spine. */
  const sheet = (material: Material) => {
    const geometry = new PlaneGeometry(W, D, N, 1)
    const xyz = geometry.getAttribute('position') as BufferAttribute
    const page = mesh(geometry, material)
    return {
      page,
      bend(angle: (s: number) => number, lift: number) {
        let x = 0
        let y = profile[0].y + lift
        for (let i = 0; i <= N; i++) {
          xyz.setXYZ(i, x, y, -D / 2)
          xyz.setXYZ(i + N + 1, x, y, D / 2)
          const a = angle((i + 0.5) / N)
          x += (Math.cos(a) * W) / N
          y += (Math.sin(a) * W) / N
        }
        xyz.needsUpdate = true
        geometry.computeVertexNormals()
      },
    }
  }
  const printed = (seed: number) => new MeshStandardMaterial({ map: textPage(seed), roughness: 0.9, side: DoubleSide })
  const right = sheet(printed(1))
  right.bend(slope, 0.006)
  const left = sheet(printed(0))
  left.bend((s) => Math.PI - slope(s), 0.006)
  // the left page is built from the spine outward, so its print must be mirrored
  const uv = left.page.geometry.getAttribute('uv') as BufferAttribute
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i))
  right.page.castShadow = left.page.castShadow = false
  // the turning leaf carries the same print, so it starts and lands without a jump
  const flying = sheet(new MeshStandardMaterial({ map: textPage(1), roughness: 0.9 }))
  const print = textPage(0)
  print.wrapS = RepeatWrapping
  print.repeat.x = -1
  print.offset.x = 1
  flying.page.add(new Mesh(flying.page.geometry, new MeshStandardMaterial({ map: print, roughness: 0.9, side: BackSide })))
  g.add(right.page, left.page, flying.page)

  const ribbon = box(0.07, 0.008, 0.5, 0.003, mat(CLAY, 0.5), 0.03, 0.03, D / 2 + 0.2)
  g.add(ribbon)
  return {
    group: g,
    pose(t) {
      const k = clamp((t % 4.6) / 2.4)
      flying.page.visible = k > 0 && k < 1
      if (!flying.page.visible) return
      // the free edge follows later than the edge at the spine
      flying.bend((s) => {
        const w = smooth(k * 1.45 - s * 0.45)
        return slope(s) * (1 - 2 * w) + Math.PI * w
      }, 0.012)
    },
  }
}

function cap(): Prop {
  const g = new Group()
  const cloth = mat('#3f7389', 0.7)
  const gold = mat(BUTTER, 0.5)
  const hat = new Group()
  hat.position.y = 0.1
  const crown = mesh(new CylinderGeometry(0.72, 0.8, 0.55, 56, 1, true), mat('#356478', 0.75), 0, 0.33, 0)
  ;(crown.material as MeshStandardMaterial).side = DoubleSide
  hat.add(crown)
  hat.add(mesh(new TorusGeometry(0.8, 0.025, 10, 56).rotateX(Math.PI / 2), cloth, 0, 0.06, 0))
  const board = box(2.05, 0.07, 2.05, 0.025, cloth, 0, 0.64, 0)
  board.rotation.y = Math.PI / 4
  hat.add(board)
  hat.add(mesh(new CylinderGeometry(0.08, 0.09, 0.05, 28), gold, 0, 0.7, 0))
  // cord from the button to the front corner, then the tassel hangs from there
  const EDGE = 1.36
  const cord = new CatmullRomCurve3([new Vector3(0, 0.72, 0), new Vector3(0.12, 0.695, 0.45), new Vector3(0.05, 0.69, 0.95), new Vector3(0, 0.69, EDGE)])
  hat.add(mesh(new TubeGeometry(cord, 40, 0.02, 10), gold))
  const tassel = new Group()
  tassel.position.set(0, 0.685, EDGE)
  tassel.add(mesh(new SphereGeometry(0.03, 16, 12), gold))
  tassel.add(rod(0.018, 0.3, gold, 0, -0.15, 0))
  tassel.add(mesh(new SphereGeometry(0.058, 20, 14), gold, 0, -0.31, 0))
  tassel.add(mesh(new CylinderGeometry(0.045, 0.095, 0.27, 20), gold, 0, -0.47, 0))
  hat.add(tassel)
  g.add(hat)

  // rolled diploma
  const roll = new Group()
  const paper = mat(PAPER, 0.85)
  roll.add(rod(0.13, 1.5, paper))
  for (const y of [-0.751, 0.751]) for (const r of [0.05, 0.085, 0.115]) roll.add(mesh(new TorusGeometry(r, 0.006, 6, 28).rotateX(Math.PI / 2), mat('#b9ab8a', 0.9), 0, y, 0))
  roll.add(rod(0.136, 0.13, mat(CLAY, 0.5)))
  const knot = mesh(new SphereGeometry(0.05, 16, 12), mat(CLAY, 0.5), 0, 0, 0.14)
  roll.add(knot)
  for (const s of [-1, 1]) {
    const loop = mesh(new TorusGeometry(0.065, 0.018, 8, 24), mat(CLAY, 0.5), 0, s * 0.09, 0.15)
    loop.scale.set(0.6, 1, 1)
    roll.add(loop)
  }
  roll.rotation.set(-0.75, 0, Math.PI / 2 + 0.12, 'YXZ')
  roll.position.set(-0.95, 0.13, 1.12)
  roll.rotation.y = 0.35
  g.add(roll)
  return {
    group: g,
    pose(t) {
      hat.position.y = 0.12 + Math.sin(t * 1.3) * 0.05
      hat.rotation.z = Math.sin(t * 0.9) * 0.035
      tassel.rotation.z = Math.sin(t * 1.9) * 0.2
      tassel.rotation.x = -0.06 + Math.sin(t * 1.4) * 0.06
    },
  }
}

const KEYS = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '√', '=']
const SUMS = [
  ['12×12=', '144'],
  ['√(9+16)=', '5'],
  ['7×8−6=', '50'],
]

function calculator(): Prop {
  const g = new Group()
  // built upright, then laid back
  const body = new Group()
  body.rotation.x = -0.5
  body.position.set(0, 0.12, 0.45)
  g.add(body)
  const W = 1.62
  const H = 2.4
  body.add(box(W, H, 0.22, 0.1, mat('#3c7468', 0.5), 0, H / 2, 0))
  body.add(box(W - 0.12, H - 0.12, 0.05, 0.02, mat(IVORY, 0.6), 0, H / 2, 0.1))
  body.add(box(W - 0.28, 0.52, 0.03, 0.012, mat(INK, 0.4), 0, H - 0.42, 0.125))
  const stand = box(1.1, 0.9, 0.05, 0.02, mat('#2e5b52', 0.6), 0, 0.36, -0.68)
  stand.rotation.x = 0.55
  g.add(stand)

  let shown = ''
  let answer = ''
  const display = sketch(640, 220, (c) => {
    c.fillStyle = '#c9d8b6'
    c.fillRect(0, 0, 640, 220)
    c.fillStyle = '#22352c'
    c.textAlign = 'right'
    c.font = '500 58px Consolas, Menlo, monospace'
    c.fillText(shown, 612, 72)
    c.font = '700 104px Consolas, Menlo, monospace'
    c.fillText(answer, 612, 188)
  })
  body.add(new Mesh(new PlaneGeometry(W - 0.36, 0.44).translate(0, H - 0.42, 0.142), new MeshBasicMaterial({ map: display.texture })))

  const keys = KEYS.map((text, i) => {
    const key = new Group()
    const op = i % 4 === 3 || i < 3
    const color = text === '=' ? CLAY : text === 'C' ? BUTTER : op ? BLUE : '#fbf7ec'
    key.add(box(0.3, 0.24, 0.1, 0.035, mat(color, 0.45)))
    const label = sketch(128, 104, (c) => {
      c.fillStyle = op && text !== 'C' ? '#fffaf0' : INK
      c.font = '600 76px Arial, sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, 64, 56)
    })
    key.add(new Mesh(new PlaneGeometry(0.24, 0.195).translate(0, 0, 0.052), new MeshBasicMaterial({ map: label.texture, transparent: true })))
    key.position.set(-0.525 + (i % 4) * 0.35, 1.5 - Math.floor(i / 4) * 0.3, 0.16)
    body.add(key)
    return key
  })
  const EACH = 6
  return {
    group: g,
    pose(t) {
      const [sum, result] = SUMS[Math.floor(t / EACH) % SUMS.length]
      const beat = (t % EACH) / 0.45
      const n = Math.min(sum.length, Math.floor(beat))
      const down = beat < sum.length ? KEYS.indexOf(sum[n]) : -1
      keys.forEach((key, i) => {
        key.position.z = 0.16 - (i === down ? Math.sin(clamp((beat % 1) * 1.6) * Math.PI) * 0.055 : 0)
      })
      const a = n === sum.length ? result : ''
      const s = sum.slice(0, n)
      if (s === shown && a === answer) return
      shown = s
      answer = a
      display.redraw()
    },
  }
}

function cup(): Prop {
  const g = new Group()
  const outline = [[0, 0], [0.5, 0], [0.56, 0.03], [0.58, 0.1], [0.62, 1.1], [0.61, 1.14], [0.575, 1.14], [0.56, 1.1], [0.52, 0.12], [0, 0.1]].map(([x, y]) => new Vector2(x, y))
  g.add(mesh(new LatheGeometry(outline, 64), mat(CLAY, 0.42)))
  for (const [y, r] of [[0.3, 0.592], [0.38, 0.595]]) g.add(mesh(new TorusGeometry(r, 0.012, 8, 64).rotateX(Math.PI / 2), mat(IVORY, 0.5), 0, y, 0))

  const stands: { o: Group; x: number; z: number; phase: number }[] = []
  /** Puts something in the cup: standing at (x, z) on the bottom and leaning outwards. */
  const put = (o: Group, x: number, z: number, outX: number, outZ: number) => {
    const holder = new Group()
    holder.position.set(x, 0.12, z)
    holder.add(o)
    g.add(holder)
    stands.push({ o: holder, x: outZ, z: -outX, phase: stands.length * 1.7 })
  }
  const upright = (color: string, length: number) => {
    const p = pencil(color, length, 0.08)
    p.rotation.x = Math.PI
    p.position.y = length + 0.52
    const o = new Group()
    o.add(p)
    return o
  }
  put(upright(BUTTER, 1.55), -0.16, 0.12, -0.17, 0.12)
  put(upright(BLUE, 1.3), 0.05, 0.2, 0.05, 0.2)
  put(upright(MINT, 1.65), 0.1, -0.2, 0.06, -0.15)

  const ruler = new Group()
  const ticks = sketch(128, 1024, (c) => {
    c.fillStyle = '#ecd9a8'
    c.fillRect(0, 0, 128, 1024)
    c.fillStyle = '#4a3d22'
    for (let i = 0; i < 51; i++) c.fillRect(0, 12 + i * 20, i % 10 === 0 ? 62 : i % 5 === 0 ? 46 : 28, 4)
    c.font = '600 34px Arial, sans-serif'
    for (let i = 0; i < 5; i++) c.fillText(String(5 - i), 74, 24 + i * 200)
  })
  ruler.add(box(0.26, 2.2, 0.03, 0.01, mat('#ecd9a8', 0.6), 0, 1.1, 0))
  for (const side of [0, Math.PI]) {
    const face = new Mesh(new PlaneGeometry(0.25, 2.16), new MeshStandardMaterial({ map: ticks.texture, roughness: 0.6 }))
    face.rotation.y = side
    face.position.set(0, 1.1, side ? -0.0165 : 0.0165)
    ruler.add(face)
  }
  put(ruler, 0.26, 0.02, 0.17, -0.02)

  const brush = new Group()
  brush.add(mesh(new CylinderGeometry(0.045, 0.028, 1.5, 20), mat('#7c3f2c', 0.4), 0, 0.75, 0))
  brush.add(mesh(new CylinderGeometry(0.06, 0.047, 0.2, 20), steel(), 0, 1.6, 0))
  const tuft = [[0, 0], [0.055, 0], [0.078, 0.1], [0.058, 0.22], [0, 0.36]].map(([x, y]) => new Vector2(x, y))
  brush.add(mesh(new LatheGeometry(tuft, 24), mat('#3b2c22', 0.9), 0, 1.7, 0))
  put(brush, -0.24, -0.14, -0.13, -0.1)

  const eraser = new Group()
  eraser.add(box(0.3, 0.16, 0.24, 0.03, mat('#f2ede2', 0.85), 0.13, 0.08, 0), box(0.32, 0.17, 0.25, 0.012, mat(BLUE, 0.6), -0.1, 0.085, 0))
  eraser.position.set(0.95, 0, 0.45)
  eraser.rotation.y = 0.5
  g.add(eraser)
  return {
    group: g,
    pose(t) {
      for (const s of stands) {
        const k = 1 + Math.sin(t * 1.1 + s.phase) * 0.1
        s.o.rotation.set(s.x * k, 0, s.z * k)
      }
    },
  }
}

function compass(): Prop {
  const g = new Group()
  const sheet = mesh(new BoxGeometry(2.2, 0.03, 1.95), mat(PAPER, 0.9), 0, 0.015, 0)
  const page = mesh(new PlaneGeometry(2.17, 1.92).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: gridPaper(1080, 956, 60), roughness: 0.9 }), 0, 0.032, 0)
  page.castShadow = false
  g.add(sheet, page)
  const R = 0.78
  const arc = stroke(Array.from({ length: 72 }, (_, i) => new Vector3(Math.cos((i / 72) * TAU) * R, 0.036, -Math.sin((i / 72) * TAU) * R)), true)
  g.add(arc.line)

  // the needle stands on the centre; everything turns around it
  const tool = new Group()
  tool.position.y = 0.035
  const metal = steel()
  const TOP = 1.75
  const leg = (toX: number, lead: boolean) => {
    const l = new Group()
    const dx = toX - R / 2
    const length = Math.hypot(dx, TOP)
    l.position.set(R / 2, TOP, 0)
    l.rotation.z = Math.atan2(dx, TOP)
    l.add(box(0.1, length * 0.62, 0.08, 0.025, metal, 0, -length * 0.31, 0))
    l.add(rod(0.055, 0.2, brass(), 0, -length * 0.62, 0))
    if (lead) {
      const p = pencil(CLAY, 0.42, 0.05)
      p.position.y = -length
      l.add(p)
    } else {
      l.add(rod(0.032, length * 0.26, metal, 0, -length * 0.74, 0))
      l.add(mesh(new ConeGeometry(0.03, length * 0.13, 16).rotateX(Math.PI), metal, 0, -length * 0.935, 0))
    }
    return l
  }
  tool.add(leg(0, false), leg(R, true))
  const joint = mesh(new CylinderGeometry(0.13, 0.13, 0.13, 36).rotateX(Math.PI / 2), brass(), R / 2, TOP, 0)
  tool.add(joint, rod(0.045, 0.32, metal, R / 2, TOP + 0.25, 0))
  g.add(tool)
  const TURN = 4.5
  return {
    group: g,
    pose(t) {
      const s = t % (TURN + 3)
      const k = smooth(s / TURN)
      const wipe = smooth((s - TURN - 1.6) / 1.4)
      tool.rotation.y = k * TAU
      arc.show(wipe, k)
    },
  }
}

export const OBJECTS: Record<Form, Entry> = {
  notebook: { make: notebook, yaw: 0.42, tilt: 0.72, middle: 0.5, scale: 1, still: 4 },
  cradle: { make: cradle, yaw: 0.5, tilt: 0.2, middle: 1, scale: 1.04, still: 0 },
  laptop: { make: laptop, yaw: -0.45, tilt: 0.3, middle: 0.82, scale: 1.1, still: 14 },
  books: { make: books, yaw: 0.42, tilt: 0.28, middle: 0.8, scale: 1.02, still: 1 },
  openBook: { make: openBook, yaw: 0.3, tilt: 0.66, middle: 0.35, scale: 1.12, still: 1.1 },
  cap: { make: cap, yaw: 0.5, tilt: 0.36, middle: 0.5, scale: 0.98, still: 1 },
  calculator: { make: calculator, yaw: -0.4, tilt: 0.18, middle: 1.24, scale: 1.14, still: 4 },
  cup: { make: cup, yaw: 0.25, tilt: 0.24, middle: 1.18, scale: 1.12, still: 1 },
  compass: { make: compass, yaw: 0.45, tilt: 0.42, middle: 0.9, scale: 1, still: 3 },
}
