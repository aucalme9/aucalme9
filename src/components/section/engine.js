// ═══════════════════════════════════════════════════════════════════════════
//  홈 3D — 건물을 세로로 잘라 정면에서 보는 단면투시도. 카메라는 언제나 잘린 면과 평행하게만 움직입니다.
//   · 화면에 담을 범위(rect: 잘린 면 위의 사각형)와 눈의 위치(eye)로 투영을 직접 계산하므로
//     잘린 면은 항상 정확한 축척이고, 마우스를 움직이면 방 안쪽 깊이만 움직입니다.
//   · 방·사람·선의 좌표는 src/building.js / 영상은 projects.js 의 mapping.media
//  [색상변경] INK / PAPER / LINE
// ═══════════════════════════════════════════════════════════════════════════
import * as THREE from 'three'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { BUILDING, DEPTH, HEAD, PEOPLE, PERSON, WALL, bounds } from '../../building'
import { asset } from '../../utils/asset'
import { drawFlow } from '../../utils/drawFlow'

const BLACK = 0x000000
const TRACE = 0xf5dc6b    // 트레이싱지 노랑 — tokens.css 의 --trace 와 같은 값
const RED = 0xe5311d      // 빨간 색연필 — tokens.css 의 --c-line
const VIDEO = 16 / 9

const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10) }

// 바닥에 비친 화면 — 벽에서 멀어질수록 흐려지고 옅어짐
const FLOOR = {
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D map; uniform vec4 crop; varying vec2 vUv;
    void main(){
      vec3 s = vec3(0.0); float r = 0.004 + vUv.y * 0.05;
      for (int i = -2; i <= 2; i++) for (int j = -1; j <= 1; j++)
        s += texture2D(map, crop.xy + clamp(vec2(vUv.x, vUv.y * 0.8) + vec2(float(i) * r, float(j) * r), 0.002, 0.998) * crop.zw).rgb;
      float k = 1.0 - vUv.y;
      gl_FragColor = vec4(s / 15.0, 0.75 * k * k);
      #include <colorspace_fragment>
    }`,
}

export function createSection({ container, layout, projects, stills, lit, onScale, onReady }) {
  const { rooms, cable } = BUILDING[layout]
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color()
  const camera = new THREE.PerspectiveCamera()

  const own = []
  const keep = (x) => { own.push(x); return x }
  const flat = (o) => keep(new THREE.MeshBasicMaterial(o))
  const ink = flat({ side: THREE.DoubleSide })
  const paper = flat({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
  const red = flat({ color: RED })
  const fine = keep(new LineMaterial({ linewidth: 1 }))
  const thick = keep(new LineMaterial({ linewidth: 2 }))

  const box = (w, h, d, mat) => new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), mat)
  const put = (o, x, y, z) => { o.position.set(x, y, z); scene.add(o); return o }
  const lineSets = []
  const lines = (pts, mat) => {
    const g = keep(new LineSegmentsGeometry())
    g.setPositions(pts.flat())
    const l = new LineSegments2(g, mat)
    l.frustumCulled = false
    lineSets.push({ g, n: pts.length / 2 })
    scene.add(l)
  }

  const figure = keep(new THREE.ShapeGeometry([
    new THREE.Shape(PERSON.map(([x, y]) => new THREE.Vector2(x, y))),
    new THREE.Shape().absellipse(0, HEAD.y, HEAD.rx, HEAD.ry, 0, Math.PI * 2),
  ]))

  // 가구·장비 — 종이색 상자에 외곽선만
  const object = (x, y, z, w, h, d) => {
    put(box(w, h, d, paper), x, y + h / 2, z)
    const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)).attributes.position
    const pts = []
    for (let i = 0; i < e.count; i++) pts.push([e.getX(i) + x, e.getY(i) + y + h / 2, e.getZ(i) + z])
    lines(pts, thick)
  }

  const screens = []   // { room, video, paint }
  const build = (key, r) => {
    const { x, y, w, h } = r
    const x1 = x + w
    const y1 = y + h
    const D = DEPTH
    // 잘린 면 (먹으로 채움) + 방 안쪽 면
    const solid = [paper, paper, paper, paper, ink, paper]
    put(box(w + WALL * 2, WALL, D, solid), x + w / 2, y - WALL / 2, -D / 2)
    put(box(w + WALL * 2, WALL, D, solid), x + w / 2, y1 + WALL / 2, -D / 2)
    put(box(WALL, h, D, solid), x - WALL / 2, y + h / 2, -D / 2)
    put(box(WALL, h, D, solid), x1 + WALL / 2, y + h / 2, -D / 2)
    put(new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), paper), x + w / 2, y + h / 2, -D)

    lines([
      [x, y, 0], [x, y, -D], [x1, y, 0], [x1, y, -D], [x, y1, 0], [x, y1, -D], [x1, y1, 0], [x1, y1, -D],
      [x, y, -D], [x1, y, -D], [x1, y, -D], [x1, y1, -D], [x1, y1, -D], [x, y1, -D], [x, y1, -D], [x, y, -D],
    ], thick)
    const grid = []
    for (let k = 1; k < w; k++) grid.push([x + k, y + 0.005, 0], [x + k, y + 0.005, -D])
    for (let k = 1; k < D; k++) grid.push([x, y + 0.005, -k], [x1, y + 0.005, -k])
    for (let k = 2; k < D; k += 2) grid.push([x, y1 - 0.005, -k], [x1, y1 - 0.005, -k], [x, y, -k], [x, y1, -k], [x1, y, -k], [x1, y1, -k])
    lines(grid, fine)

    PEOPLE[key].forEach(([fx, z], i) => {
      const p = put(new THREE.Mesh(figure, ink), x + w * fx, y, -z)
      p.scale.setScalar(0.97 + (i % 3) * 0.04)
    })
  }

  // 벽의 화면 — area: 벽 위의 자리(좌·우 벽이면 side), uv: 원본에서 쓸 부분
  const surface = (mat, w, h, [u, v, us, vs]) => {
    const g = keep(new THREE.PlaneGeometry(w, h))
    const a = g.attributes.uv
    for (let i = 0; i < a.count; i++) a.setXY(i, u + a.getX(i) * us, v + a.getY(i) * vs)
    return new THREE.Mesh(g, mat)
  }

  Object.entries(rooms).forEach(([key, r]) => build(key, r))

  projects.forEach((project, i) => {
    const r = rooms[i]
    if (!r) return
    const { x, y, w, h } = r
    const media = project.mapping?.media
    const three = i === 2                      // 졸업전시 방은 세 벽이 모두 화면
    const total = three ? w + DEPTH * 2 : w
    let texture
    let video = null
    let paint = null
    if (media) {
      video = document.createElement('video')
      Object.assign(video, { src: asset(media), muted: true, loop: true, playsInline: true, preload: 'auto' })
      video.setAttribute('playsinline', '')
      texture = new THREE.VideoTexture(video)
    } else {
      const canvas = document.createElement('canvas')
      texture = new THREE.CanvasTexture(canvas)
      paint = (fg, bg) => { drawFlow(canvas, project.flow, w / h, fg, bg); texture.needsUpdate = true }
      paint('#fff', '#000')
    }
    keep(texture)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    const ta = media ? VIDEO : w / h
    const a = total / h
    const us = Math.min(1, a / ta)
    const vs = Math.min(1, ta / a)
    const crop = [(1 - us) / 2, (1 - vs) / 2, us, vs]
    const mat = flat({ map: texture })
    const part = (from, len) => [crop[0] + (from / total) * us, crop[1], (len / total) * us, vs]
    put(surface(mat, w, h, part(three ? DEPTH : 0, w)), x + w / 2, y + h / 2, -DEPTH + 0.01)
    if (three) {
      const l = put(surface(mat, DEPTH, h, part(0, DEPTH)), x + 0.01, y + h / 2, -DEPTH / 2)
      l.rotation.y = Math.PI / 2
      const rr = put(surface(mat, DEPTH, h, part(DEPTH + w, DEPTH)), x + w - 0.01, y + h / 2, -DEPTH / 2)
      rr.rotation.y = -Math.PI / 2
    }
    if (media) {
      const pool = keep(new THREE.ShaderMaterial({
        ...FLOOR, uniforms: { map: { value: texture }, crop: { value: new THREE.Vector4(...part(three ? DEPTH : 0, w)) } },
        transparent: true, depthWrite: false,
      }))
      const g = keep(new THREE.PlaneGeometry(w, 5))
      const m = put(new THREE.Mesh(g, pool), x + w / 2, y + 0.02, -DEPTH + 2.5)
      m.rotation.x = -Math.PI / 2
      m.scale.y = -1
      pool.side = THREE.DoubleSide
    }
    screens.push({ i, video, paint, r })
  })

  // ── 방마다 다른 장비와 가구 ──
  {
    const d = rooms.desk
    const tx = d.x + d.w * 0.75
    object(tx, d.y, -2.4, 2.2, 0.95, 1)                                // 설계자의 책상
    object(d.x + d.w * 0.42, d.y, -6.6, 3, 0.45, 0.9)
    // 뒷벽에 붙인 작업 장면들
    const loader = new THREE.TextureLoader()
    const cols = Math.ceil(stills.length / 2)
    const cw = (d.w - 1.2) / cols
    const ch = (cw - 0.16) / VIDEO
    stills.forEach((s, k) => {
      const t = keep(loader.load(asset(s)))
      t.colorSpace = THREE.SRGBColorSpace
      const row = Math.floor(k / cols)
      put(surface(flat({ map: t }), cw - 0.16, ch, [0, 0, 1, 1]), d.x + 0.6 + cw * (k % cols + 0.5), d.y + d.h - 0.55 - ch / 2 - row * (ch + 0.16), -DEPTH + 0.02)
    })
    const b = rooms[1]
    object(b.x + b.w * 0.36, b.y, -4.2, 3, 0.45, 0.8)                  // 전시장 의자
    object(b.x + b.w * 0.7, b.y, -4.2, 3, 0.45, 0.8)
    const c = rooms[2]
    object(c.x + c.w / 2, c.y + c.h - 0.5, -DEPTH + 1.1, 1.1, 0.3, 0.7) // 초단초점 프로젝터
    object(c.x + c.w / 2, c.y, -DEPTH + 0.5, 0.5, 0.14, 0.2)           // Kinect
    const dash = []
    ;[[0.2, 3.6], [0.47, 5.4], [0.8, 2.8]].forEach(([fx, z]) => {      // 센서 → 관람객
      const from = new THREE.Vector3(c.x + c.w / 2, c.y + 0.14, -DEPTH + 0.6)
      const to = new THREE.Vector3(c.x + c.w * fx, c.y + 1.1, -z)
      for (let k = 0; k < 24; k += 2) dash.push(from.clone().lerp(to, k / 24).toArray(), from.clone().lerp(to, (k + 1) / 24).toArray())
    })
    lines(dash, thick)
    const s = rooms[3]
    const mid = s.x + s.w * 0.5
    object(mid, s.y, -4.4, 2.6, 0.75, 0.8)                             // 스튜디오 책상 · MIDI · 스피커
    object(mid, s.y + 0.75, -4.4, 0.9, 0.08, 0.4)
    object(mid - 2.4, s.y, -5, 0.5, 1.25, 0.5)
    object(mid + 2.4, s.y, -5, 0.5, 1.25, 0.5)
  }

  // ── 설계자의 선 ──
  const wire = cable.map((pts) => {
    const seg = pts.slice(1).map((q, k) => {
      const p = pts[k]
      const len = Math.hypot(q[0] - p[0], q[1] - p[1])
      const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), red)
      m.position.z = 0.03
      m.renderOrder = 5
      scene.add(m)
      return { p, q, len, m }
    })
    const [ex, ey] = pts[pts.length - 1]
    const end = put(new THREE.Mesh(keep(new THREE.PlaneGeometry(0.5, 0.5)), red), ex, ey, 0.03)
    return { seg, end, total: seg.reduce((a, s) => a + s.len, 0) }
  })
  const W = 0.13
  const drawWire = (t) => wire.forEach(({ seg, end, total }, i) => {
    let left = total * smooth(t - 1 - i)          // 장면 i+1 → i+2 로 가는 동안 그어짐
    end.visible = left > total - 0.02
    seg.forEach(({ p, q, len, m }) => {
      const l = Math.min(len, Math.max(0, left))
      left -= len
      m.visible = l > 0
      if (!m.visible) return
      const dx = (q[0] - p[0]) / len
      const dy = (q[1] - p[1]) / len
      m.position.x = p[0] + (dx * l) / 2
      m.position.y = p[1] + (dy * l) / 2
      m.scale.set(Math.abs(dx) * l + W, Math.abs(dy) * l + W, 1)
    })
  })

  // ── 화면에 담는 범위 ──
  const B = bounds(rooms)
  let shots = []
  let aspect = 1
  const frameOf = (r, side, top, { cx = r.x + r.w / 2, k = 1, ey, dist } = {}) => {
    const h = Math.max(r.h + WALL + top, (r.w + side * 2) / aspect) * k
    return { cx, y: r.y - WALL, w: h * aspect, ex: r.x + r.w / 2, ey, dist: dist ?? Math.max(7, r.w * 0.62, r.h * 1.3) }
  }
  const place = () => {
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1
    renderer.setSize(w, h, false)
    aspect = w / h
    fine.resolution.set(w, h)
    thick.resolution.set(w, h)
    const all = { x: B.x0, y: 0, w: B.x1 - B.x0, h: B.y1 }
    const tall = layout === 'column'
    const room = (r) => frameOf(r, tall ? 0.9 : 1.6, tall ? 1.4 : 1.5, { ey: r.y + 1.65 })
    shots = [
      frameOf(all, 2.2, 1.6, { ey: B.y1 * 0.42, dist: 26 }),
      room(rooms.desk),
      ...projects.map((_, i) => room(rooms[i])),
      frameOf(all, 2.2, 1, { cx: tall ? all.x + all.w / 2 : all.x + all.w * -0.35, k: tall ? 2 : 3, ey: 1.65, dist: 40 }),
    ]
  }

  // ── 색 ──
  const paintAll = (on) => {
    const bg = on ? TRACE : BLACK
    const fg = on ? BLACK : TRACE
    scene.background.setHex(bg)
    paper.color.setHex(bg)
    ink.color.setHex(fg)
    fine.color.setHex(fg)
    thick.color.setHex(fg)
    fine.linewidth = on ? 0.6 : 0.5
    const css = (c) => `#${c.toString(16).padStart(6, '0')}`
    screens.forEach((s) => s.paint?.(css(fg), css(bg)))
  }
  let isLit = lit
  paintAll(isLit)
  document.fonts?.load('38px Orbit').then(() => paintAll(isLit)).catch(() => {})

  let t = 0
  let tTo = 0
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e) => { mouse.tx = e.clientX / window.innerWidth - 0.5; mouse.ty = e.clientY / window.innerHeight - 0.5 }
  window.addEventListener('pointermove', onMove, { passive: true })

  const NEAR = 0.1
  const view = {}
  const aim = () => {
    const i = Math.min(shots.length - 2, Math.floor(t))
    const A = shots[i]
    const Z = shots[i + 1]
    const f = smooth((t - i - 0.18) / 0.64)
    const mix = (k) => A[k] + (Z[k] - A[k]) * f
    view.w = Math.exp(Math.log(A.w) + (Math.log(Z.w) - Math.log(A.w)) * f)
    // 확대와 이동이 함께 갈 때 목표가 화면 밖으로 새지 않도록, 폭의 변화에 맞춰 옮김
    const g = Math.abs(Z.w - A.w) > 1 ? (view.w - A.w) / (Z.w - A.w) : f
    view.cx = A.cx + (Z.cx - A.cx) * g
    view.y = A.y + (Z.y - A.y) * g
    const dist = mix('dist')
    const ex = A.ex + (Z.ex - A.ex) * g + mouse.x * dist * 0.5
    const ey = A.ey + (Z.ey - A.ey) * g - mouse.y * dist * 0.16
    const h = view.w / aspect
    const n = NEAR / dist
    camera.position.set(ex, ey, dist)
    camera.projectionMatrix.makePerspective((view.cx - view.w / 2 - ex) * n, (view.cx + view.w / 2 - ex) * n, (view.y + h - ey) * n, (view.y - ey) * n, NEAR, 400)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    onScale?.(view.w / ((container.clientWidth || 1) * 0.0254 / 96))     // CSS 1px = 1/96 인치
  }

  let raf = 0
  let visible = true
  let first = 0
  let last = 0
  let shown = -1
  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.25, (now - last) / 1000)
    last = now
    const ease = (rate) => 1 - Math.exp(-rate * dt)
    t += (tTo - t) * ease(5.5)
    mouse.x += (mouse.tx - mouse.x) * ease(3.5)
    mouse.y += (mouse.ty - mouse.y) * ease(3.5)
    if (!first) { first = now; onReady?.() }
    // 처음 2.4초 — 도면이 그어짐
    const p = Math.min(1, (now - first) / 2400)
    if (shown < 1) { shown = p; lineSets.forEach(({ g, n }) => { g.instanceCount = Math.max(1, Math.ceil(n * smooth(p))) }) }
    const wide = t < 0.8 || t > shots.length - 1.8
    screens.forEach(({ i, video }) => {
      if (!video) return
      const on = wide || Math.abs(t - (i + 2)) < 1.4
      if (on && video.paused) video.play().catch(() => {})
      if (!on && !video.paused) video.pause()
    })
    aim()
    drawWire(t)
    renderer.render(scene, camera)
  }
  const sync = () => {
    const on = visible && !document.hidden
    if (on && !raf) raf = requestAnimationFrame(frame)
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; screens.forEach((s) => s.video?.pause()) }
  }
  const ro = new ResizeObserver(place)
  ro.observe(container)
  place()
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() })
  io.observe(container)
  document.addEventListener('visibilitychange', sync)
  sync()

  return {
    setT: (v) => { tTo = v },
    jump: (v) => { t = tTo = v },
    setLit: (on) => { isLit = on; paintAll(on) },
    // 화면 좌표(0–1) → 그 자리에 있는 방
    roomAt: (px, py) => {
      const x = view.cx + (px - 0.5) * view.w
      const y = view.y + (1 - py) * (view.w / aspect)
      return Object.keys(rooms).find((k) => { const r = rooms[k]; return x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h }) ?? null
    },
    dispose: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', onMove)
      screens.forEach(({ video }) => { if (video) { video.pause(); video.removeAttribute('src'); video.load() } })
      own.forEach((o) => o.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
