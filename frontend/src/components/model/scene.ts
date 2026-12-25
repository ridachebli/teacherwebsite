import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Material,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Texture,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { Form } from './forms'
import { OBJECTS, type Prop } from './objects'

export interface ModelScene {
  show: (form: Form) => void
  spin: (dx: number, dy: number) => void
  release: () => void
  lean: (x: number, y: number) => void
  run: (on: boolean) => void
  destroy: () => void
}

interface Placed extends Prop {
  /** How present the object is: 0 gone, 1 standing. */
  here: number
  time: number
}

const TAU = Math.PI * 2
/** Lands a little past its size, then settles. */
const pop = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2

/** Study objects on a turntable. Throws when WebGL is not available. */
export function createModel(canvas: HTMLCanvasElement, first: Form, still: boolean): ModelScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 30)

  // a soft room to reflect in the metal parts
  const pmrem = new PMREMGenerator(renderer)
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04)
  pmrem.dispose()
  scene.environment = room.texture
  scene.environmentIntensity = 0.38

  scene.add(new HemisphereLight('#f4f7ee', '#1d4a3f', 0.55))
  const key = new DirectionalLight('#fff3df', 1.55)
  key.position.set(-2.2, 6.2, 3)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.normalBias = 0.02
  key.shadow.bias = -0.0004
  key.shadow.radius = 5
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 13 })
  const rim = new DirectionalLight('#d9a24a', 0.9)
  rim.position.set(3.5, 1.5, -3)
  scene.add(key, rim)

  const table = new Group()
  const floor = new Mesh(new PlaneGeometry(12, 12).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.32 }))
  floor.receiveShadow = true
  floor.position.y = -0.002
  const turntable = new Group()
  table.add(floor, turntable)
  scene.add(table)

  const placed = new Map<Form, Placed>()
  const place = (form: Form, here: number) => {
    let p = placed.get(form)
    if (!p) {
      p = { ...OBJECTS[form].make(), here, time: still ? OBJECTS[form].still : 0 }
      placed.set(form, p)
      turntable.add(p.group)
    }
    return p
  }

  let current: Form = first
  place(first, still ? 1 : 0)
  const view = { yaw: OBJECTS[first].yaw, tilt: OBJECTS[first].tilt, middle: OBJECTS[first].middle }
  let clock = 0
  let yaw = 0
  let speed = 0
  let tilt = 0
  let held = false
  const lean = { x: 0, y: 0, tx: 0, ty: 0 }

  const draw = () => {
    for (const [form, p] of placed) {
      p.group.visible = p.here > 0.001
      if (!p.group.visible) continue
      const k = Math.max(0.001, form === current ? pop(p.here) : p.here * p.here)
      p.group.scale.setScalar(k * OBJECTS[form].scale)
      p.pose(p.time)
    }
    turntable.rotation.y = view.yaw + yaw + lean.x * 0.22 + (still ? 0 : Math.sin(clock * 0.45) * 0.28)
    table.rotation.x = Math.max(0.03, view.tilt + tilt + lean.y * 0.1)
    // keep the middle of the object, not its foot, in the centre of the picture
    table.position.set(0, -view.middle * Math.cos(table.rotation.x), -view.middle * Math.sin(table.rotation.x))
    renderer.render(scene, camera)
  }

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // keep the whole object in view on tall, narrow stages too
    camera.position.set(0, 0, 6.5 / Math.min(1, camera.aspect))
    camera.updateProjectionMatrix()
    draw()
  }

  let raf = 0
  let last = 0
  const tick = (now: number) => {
    const dt = Math.max(0, Math.min(0.04, (now - last) / 1000))
    last = now
    clock += dt
    for (const [form, p] of placed) {
      const on = form === current
      p.here = Math.max(0, Math.min(1, p.here + (on ? dt / 0.7 : -dt / 0.3)))
      if (p.here > 0) p.time += dt
      else if (!on) p.time = 0
    }
    const ease = Math.min(1, dt * 5)
    const o = OBJECTS[current]
    view.yaw += (o.yaw - view.yaw) * ease
    view.tilt += (o.tilt - view.tilt) * ease
    view.middle += (o.middle - view.middle) * ease
    if (!held) {
      yaw += speed * dt
      speed *= Math.exp(-dt * 2)
      // drifts back to its best side, the short way round
      yaw -= Math.round(yaw / TAU) * TAU
      yaw -= yaw * Math.min(1, dt * 0.9)
      tilt -= tilt * Math.min(1, dt * 0.9)
    }
    lean.x += (lean.tx - lean.x) * Math.min(1, dt * 4)
    lean.y += (lean.ty - lean.y) * Math.min(1, dt * 4)
    draw()
    raf = requestAnimationFrame(tick)
  }

  const ro = new ResizeObserver(size)
  ro.observe(canvas)

  return {
    show(form) {
      if (form === current) return
      current = form
      place(form, 0)
      if (!still) return
      for (const [f, p] of placed) p.here = f === form ? 1 : 0
      Object.assign(view, { yaw: OBJECTS[form].yaw, tilt: OBJECTS[form].tilt, middle: OBJECTS[form].middle })
      draw()
    },
    spin(dx, dy) {
      held = true
      yaw += dx * 0.009
      speed = Math.max(-6, Math.min(6, dx * 0.4))
      tilt = Math.max(-0.5, Math.min(0.8, tilt + dy * 0.007))
      if (still) draw()
    },
    release() {
      held = false
    },
    lean(x, y) {
      lean.tx = x
      lean.ty = y
    },
    run(on) {
      cancelAnimationFrame(raf)
      if (!on || still) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.geometry.dispose()
        for (const m of [o.material].flat() as Material[]) {
          if ('map' in m && m.map instanceof Texture) m.map.dispose()
          m.dispose()
        }
      })
      key.shadow.dispose()
      room.dispose()
      renderer.dispose()
    },
  }
}
