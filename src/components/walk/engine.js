// ═══════════════════════════════════════════════════════════════════════════
//  홈 3D — '이재훈' 평면도를 벽으로 세운 건물. 카메라가 위에서 내려와 획 사이를 걷습니다.
//   · 벽 좌표는 src/plan.js, 방마다 투사하는 영상은 projects.js 의 mapping.media
//     (영상이 없는 작업은 flow 의 작업 흐름도를 벽에 투사)
//   · 영상의 평균색이 방의 조명 색이 됨 — 벽과 바닥을 물들이는 빛은 모두 작업에서 나옴
//   [카메라]  STATIONS 의 eye(서는 자리) / look(보는 곳) = [x, y, 높이m] (글자 안 좌표)
//   [벽 높이] H,  [칸 크기] U (한 칸 = U 미터)
// ═══════════════════════════════════════════════════════════════════════════
import * as THREE from 'three'
import { LAYOUT, ROOMS } from '../../plan'
import { asset } from '../../utils/asset'

const U = 2.2
const H = 4.4
const FOV = 52
const VIDEO_ASPECT = 16 / 9

const arc = (cx, cy, r, a0, a1, n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })

// line = 화면이 붙는 벽선 (보는 사람 기준 왼쪽 → 오른쪽), toward = 빛이 떨어지는 바닥 쪽의 한 점
//  vc = 가로로 긴 벽에 잘라 쓸 영상 띠의 세로 중심 (0 아래 – 1 위), people = 스케일 인물
const STATIONS = [
  { eye: [3.4, 6.95, 1.6], look: [3.4, 3, 2.05], line: arc(3.4, 5, 2.27, 165, 375), toward: [3.4, 5], vc: 0.5, people: [[2.5, 4.3], [4.35, 3.9]] },
  { eye: [10.35, 9.8, 1.6], look: [9.5, 4.6, 1.95], line: [[9.43, 9.9], [9.43, 0.1]], toward: [12, 5], vc: 0.56, people: [[10.1, 6.2], [10.5, 3.6], [10, 1.6]] },
  { eye: [2.95, 9.7, 1.6], look: [2.95, 3.6, 2.2], line: [[1.05, 8.65], [2.95, 3.42], [4.85, 8.65]], toward: [2.95, 9], vc: 0.5, people: [[2.35, 7.1], [3.5, 6]] },
  { eye: [8.35, 10.6, 1.6], look: [8.35, 5.4, 2.05], line: [[7.73, 9.6], [7.73, 5.43], [8.97, 5.43], [8.97, 9.6]], toward: [8.35, 9], vc: 0.5, people: [[8.55, 6.9]] },
  { eye: [8.9, 7.0, 1.6], look: [4.4, 9.1, 2.0], line: [[9.1, 9.07], [2.03, 9.07]], toward: [5, 7.4], vc: 0.5, people: [[4.2, 8.35], [6.6, 8.5]] },
]

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }

// 작업 흐름도(flow)를 투사용 그림으로 — 상세 페이지의 노드 그래프와 같은 데이터
function drawFlow(canvas, flow, aspect) {
  canvas.width = 2048
  canvas.height = Math.round(2048 / aspect)
  const c = canvas.getContext('2d')
  const W = canvas.width
  const Hh = canvas.height
  const cols = Math.max(...flow.nodes.map((n) => n.col)) + 1
  const rows = Math.max(...flow.nodes.map((n) => n.row)) + 1
  const bw = (W / cols) * 0.72
  const bh = Math.min(90, (Hh / rows) * 0.42)
  const at = Object.fromEntries(flow.nodes.map((n) => [n.id, [(W / cols) * (n.col + 0.5), (Hh * (n.row + 0.8)) / (rows + 0.6)]]))
  c.fillStyle = '#050505'
  c.fillRect(0, 0, W, Hh)
  c.strokeStyle = c.fillStyle = '#fff'
  c.lineWidth = 5
  flow.edges.forEach(([a, b]) => {
    const [x1, y1] = at[a]
    const [x2, y2] = at[b]
    if (x2 <= x1) return
    c.beginPath(); c.moveTo(x1 + bw / 2, y1); c.lineTo(x2 - bw / 2, y2); c.stroke()
  })
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  flow.nodes.forEach((n) => {
    const [x, y] = at[n.id]
    if (n.type === 'output') c.fillRect(x - bw / 2, y - bh / 2, bw, bh)
    else c.strokeRect(x - bw / 2, y - bh / 2, bw, bh)
    c.fillStyle = n.type === 'output' ? '#000' : '#fff'
    c.font = '34px "Gasoek One", sans-serif'
    c.fillText(n.label, x, y + 2, bw - 24)
    c.fillStyle = '#fff'
  })
}

const VERT = `
  attribute float fall; varying vec2 vUv; varying float vFall;
  void main(){ vUv = uv; vFall = fall; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
// 벽의 화면 — cover 만큼 벽의 조명을 덮어, 방이 밝아도 영상 색이 날아가지 않게 함
const FRAG_WALL = `
  uniform sampler2D map; uniform float gain; uniform float cover; varying vec2 vUv;
  void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb * gain, 1.0);
    #include <colorspace_fragment>
    gl_FragColor.a = cover;
  }`
// 바닥에 비친 빛 — 벽에서 멀어질수록 흐려짐
const FRAG_FLOOR = `
  uniform sampler2D map; uniform float gain; varying vec2 vUv; varying float vFall;
  void main(){
    vec3 s = vec3(0.0); float r = 0.006 + vFall * 0.05;
    for (int i = -2; i <= 2; i++) for (int j = -1; j <= 1; j++)
      s += texture2D(map, clamp(vUv + vec2(float(i) * r, float(j) * r * 1.6), 0.002, 0.998)).rgb;
    float k = (1.0 - vFall);
    gl_FragColor = vec4(s / 15.0 * gain * k * k, 1.0);
    #include <colorspace_fragment>
  }`

export function createWalk({ container, projects, lit, onReady }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color()
  scene.fog = new THREE.Fog(0, 10, 60)
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 400)

  const mats = {
    cap: new THREE.MeshBasicMaterial({ fog: false }),                 // 평면도에서 까맣게(하얗게) 칠해지는 벽의 단면
    side: new THREE.MeshLambertMaterial(),
    floor: new THREE.MeshLambertMaterial(),
    figure: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
  }
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777)
  const sun = new THREE.DirectionalLight(0xffffff)
  sun.position.set(-6, 10, 4)
  scene.add(hemi, sun)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mats.floor)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.01
  scene.add(floor)

  const own = []   // 정리할 geometry / texture / material
  const keep = (x) => { own.push(x); return x }
  const syllables = [0, 1, 2].map(() => { const g = new THREE.Group(); scene.add(g); return g })

  // ── 벽 세우기 ──
  ROOMS.forEach((room) => room.shapes.forEach(({ ring, poly }) => {
    let s
    if (ring) {
      const [cx, cy, R, r] = ring
      s = new THREE.Shape().absarc(cx * U, -cy * U, R * U, 0, Math.PI * 2)
      s.holes.push(new THREE.Path().absarc(cx * U, -cy * U, r * U, 0, Math.PI * 2, true))
    } else s = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x * U, -y * U)))
    const geo = keep(new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false, curveSegments: 72 }))
    geo.rotateX(-Math.PI / 2)
    syllables[room.s].add(new THREE.Mesh(geo, [mats.cap, mats.side]))
  }))

  // ── 방마다: 화면 + 바닥에 비친 빛 + 조명 + 사람 ──
  // 스케일 인물 — 도면에 세우는 사람 실루엣 (항상 카메라를 향하는 얇은 판)
  const half = [[0.05, 1.52], [0.07, 1.46], [0.17, 1.42], [0.215, 1.36], [0.235, 1.2], [0.25, 0.98], [0.245, 0.8], [0.21, 0.77], [0.19, 0.84], [0.175, 0.95], [0.17, 0.72], [0.15, 0.4], [0.13, 0.08], [0.17, 0], [0.05, 0], [0.045, 0.4], [0.012, 0.76]]
  const person = keep(new THREE.ShapeGeometry([
    new THREE.Shape([...half, ...half.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => new THREE.Vector2(x, y))),
    new THREE.Shape().absellipse(0, 1.63, 0.095, 0.125, 0, Math.PI * 2),
  ]))
  const people = []
  const probe = document.createElement('canvas')
  probe.width = probe.height = 4
  const pctx = probe.getContext('2d', { willReadFrequently: true })

  const rooms = STATIONS.slice(0, projects.length).map((st, i) => {
    const project = projects[i]
    const group = syllables[ROOMS[i].s]
    const len = [0]
    for (let k = 1; k < st.line.length; k++) len.push(len[k - 1] + Math.hypot(st.line[k][0] - st.line[k - 1][0], st.line[k][1] - st.line[k - 1][1]) * U)
    const total = len[len.length - 1]
    const aspect = total / H

    let texture
    let video = null
    const media = project.mapping?.media
    if (media) {
      video = document.createElement('video')
      Object.assign(video, { src: asset(media), muted: true, loop: true, playsInline: true, preload: 'auto' })
      video.setAttribute('playsinline', '')
      texture = new THREE.VideoTexture(video)
    } else {
      const canvas = document.createElement('canvas')
      const paint = () => { drawFlow(canvas, project.flow, aspect); texture.needsUpdate = true }
      texture = new THREE.CanvasTexture(canvas)
      paint()
      document.fonts?.load('34px "Gasoek One"').then(paint).catch(() => {})
    }
    keep(texture)
    texture.colorSpace = THREE.SRGBColorSpace

    // 벽 비율에 맞춰 영상의 가운데 띠만 사용 (늘어나지 않게)
    const ta = media ? VIDEO_ASPECT : aspect
    const vs = Math.min(1, ta / aspect)
    const us = Math.min(1, aspect / ta)
    const v0 = Math.min(1 - vs, Math.max(0, st.vc - vs / 2))
    const u0 = (1 - us) / 2

    const make = (isFloor) => {
      const pos = []; const uv = []; const fall = []; const idx = []
      const reach = 3.4
      st.line.forEach(([x, y], k) => {
        const u = u0 + (len[k] / total) * us
        // 바닥: 벽선에서 방 안쪽으로 뻗는 방향
        const p = st.line[Math.max(0, k - 1)]
        const q = st.line[Math.min(st.line.length - 1, k + 1)]
        let nx = -(q[1] - p[1]); let ny = q[0] - p[0]
        const l = Math.hypot(nx, ny) || 1
        nx /= l; ny /= l
        if (nx * (st.toward[0] - x) + ny * (st.toward[1] - y) < 0) { nx = -nx; ny = -ny }
        if (isFloor) {
          pos.push(x * U, 0.01, y * U, x * U + nx * reach, 0.01, y * U + ny * reach)
          uv.push(u, v0, u, v0 + vs * 0.75)
          fall.push(0, 1)
        } else {
          pos.push(x * U, 0.02, y * U, x * U, H - 0.02, y * U)
          uv.push(u, v0, u, v0 + vs)
          fall.push(0, 0)
        }
        if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
      })
      const geo = keep(new THREE.BufferGeometry())
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      geo.setAttribute('fall', new THREE.Float32BufferAttribute(fall, 1))
      geo.setIndex(idx)
      const mat = keep(new THREE.ShaderMaterial({
        uniforms: { map: { value: texture }, gain: { value: 1 }, cover: { value: 0.85 } },
        vertexShader: VERT,
        fragmentShader: isFloor ? FRAG_FLOOR : FRAG_WALL,
        side: THREE.DoubleSide, transparent: true, depthWrite: false,
        ...(isFloor ? { blending: THREE.AdditiveBlending } : { premultipliedAlpha: true }),
      }))
      const mesh = new THREE.Mesh(geo, mat)
      mesh.renderOrder = isFloor ? 1 : 2
      group.add(mesh)
      return mat
    }
    const wall = make(false)
    const pool = make(true)

    const light = new THREE.PointLight(0xffffff, 0, 16, 1.6)
    light.position.set(((st.look[0] + st.toward[0]) / 2) * U, 2.4, ((st.look[1] + st.toward[1]) / 2) * U)
    group.add(light)

    st.people.forEach(([x, y], k) => {
      const f = new THREE.Mesh(person, mats.figure)
      people.push(f)
      f.position.set(x * U, 0, y * U)
      f.scale.setScalar(0.96 + (k % 2) * 0.06)
      group.add(f)
    })
    return { st, video, texture, wall, pool, light, tint: new THREE.Color(0.3, 0.3, 0.3), s: ROOMS[i].s }
  })

  // ── 카메라 자리 (가로쓰기 / 세로쓰기 배치에 따라 다시 계산) ──
  let shots = []
  const m = new THREE.Matrix4()
  const shot = (eye, look, up = [0, 1, 0]) => {
    const e = new THREE.Vector3(...eye)
    m.lookAt(e, new THREE.Vector3(...look), new THREE.Vector3(...up))
    return { eye: e, q: new THREE.Quaternion().setFromRotationMatrix(m) }
  }
  const place = () => {
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w < h ? 68 : FOV
    camera.updateProjectionMatrix()
    const L = LAYOUT[w < h ? 'column' : 'row']
    const off = L.at.map(([x, y]) => [(x - L.w / 2) * U, (y - L.h / 2) * U])
    syllables.forEach((g, k) => g.position.set(off[k][0], 0, off[k][1]))
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    const fit = (margin) => Math.max((L.w * U * margin) / (2 * tan * camera.aspect), (L.h * U * margin) / (2 * tan)) + H
    const top = fit(w < h ? 1.52 : 1.12)
    const drop = w < h ? L.h * U * 0.135 : Math.min(9, top * 0.11)     // 이름을 살짝 위로 올려 아래 자막 자리를 비움
    const far = fit(w < h ? 1.75 : 1.3)
    shots = [
      shot([0, top, drop], [0, 0, drop], [0, 0, -1]),
      ...rooms.map(({ st, s }) => {
        const p = ([x, y, z]) => [x * U + off[s][0], z, y * U + off[s][1]]
        return shot(p(st.eye), p(st.look))
      }),
      shot([-far * 0.2, far * 0.62, far * 0.74], [0, 0, w < h ? 9 : 5]),
    ]
  }

  // ── 불 켜기 / 끄기 — L: 0(암전) → 1(점등) ──
  const mix = (a, b, k, out) => out.setHex(a).lerp(new THREE.Color(b), k)
  let L = lit ? 1 : 0
  let Lto = L
  const paint = () => {
    mix(0x000000, 0xc6c8c6, L, scene.background)
    scene.fog.color.copy(scene.background)
    mix(0xffffff, 0x000000, L, mats.cap.color)
    mix(0x5a5a5a, 0xc4c6c3, L, mats.side.color)
    mix(0x343434, 0x161616, L, mats.floor.color)
    mats.floor.emissive.copy(scene.background)
    mix(0x000000, 0x1c1c1c, L, mats.figure.color)
    hemi.intensity = 0.16 + L * 1.05
    sun.intensity = 0.12 + L * 1.1
    rooms.forEach((r) => { r.wall.uniforms.gain.value = 1.05 - L * 0.15; r.pool.uniforms.gain.value = 0.85 - L * 0.68 })
  }
  paint()

  let t = 0
  let tTo = 0
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e) => { mouse.tx = e.clientX / window.innerWidth - 0.5; mouse.ty = e.clientY / window.innerHeight - 0.5 }
  window.addEventListener('pointermove', onMove, { passive: true })

  const fwd = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const euler = new THREE.Euler(0, 0, 0, 'YXZ')
  const aim = () => {
    const i = Math.min(shots.length - 2, Math.floor(t))
    const f = t - i
    const A = shots[i]
    const B = shots[i + 1]
    const inside = i > 0 && i < shots.length - 2           // 방 → 방: 벽을 넘어감
    const move = inside ? smooth(0.38, 0.72, f) : smooth(0.16, 0.86, f)
    camera.position.lerpVectors(A.eye, B.eye, move)
    if (inside) camera.position.y += 13 * smooth(0.18, 0.46, f) * (1 - smooth(0.58, 0.86, f))
    camera.quaternion.slerpQuaternions(A.q, B.q, inside ? smooth(0.3, 0.8, f) : smooth(0.3, 0.86, f))
    // 방에 머무는 동안에도 스크롤에 따라 조금씩 다가감
    const n = Math.round(t)
    if (n > 0 && n < shots.length - 1) {
      const d = Math.max(-0.18, Math.min(0.18, t - n))
      fwd.set(0, 0, -1).applyQuaternion(shots[n].q)
      camera.position.addScaledVector(fwd, d * 4)
    }
    turn.setFromEuler(euler.set(-mouse.y * 0.05, -mouse.x * 0.09, 0))
    camera.quaternion.multiply(turn)
    people.forEach((f) => {
      const s = f.parent.position
      f.rotation.y = Math.atan2(camera.position.x - s.x - f.position.x, camera.position.z - s.z - f.position.z)
    })
    const y = camera.position.y
    scene.fog.near = 14 + y * 6
    scene.fog.far = 64 + y * 9
  }

  // 영상 평균색 → 조명 색 (0.2초마다)
  const sample = () => rooms.forEach((r) => {
    const src = r.video || r.texture.image
    if (r.video && r.video.readyState < 2) return
    try {
      pctx.drawImage(src, 0, 0, 4, 4)
      const d = pctx.getImageData(0, 0, 4, 4).data
      let R = 0; let G = 0; let B = 0
      for (let k = 0; k < 64; k += 4) { R += d[k]; G += d[k + 1]; B += d[k + 2] }
      r.tint.setRGB(R / 4080, G / 4080, B / 4080, THREE.SRGBColorSpace)
    } catch { /* 아직 읽을 수 없는 프레임 */ }
  })

  let raf = 0
  let visible = true
  let first = true
  let last = 0
  let nextSample = 0
  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.25, (now - last) / 1000)      // 초 단위 — 화면 주사율이나 기기 속도와 상관없이 같은 빠르기
    last = now
    const ease = (rate) => 1 - Math.exp(-rate * dt)
    t += (tTo - t) * ease(5.3)
    mouse.x += (mouse.tx - mouse.x) * ease(3.1)
    mouse.y += (mouse.ty - mouse.y) * ease(3.1)
    if (Math.abs(Lto - L) > 0.001) { L += (Lto - L) * ease(4.4); paint() }
    if (now >= nextSample) {
      nextSample = now + 200
      sample()
      const wide = t < 0.75 || t > shots.length - 1.75     // 건물 전체가 보일 때는 모든 영상 재생
      rooms.forEach((r, i) => {
        if (!r.video) return
        const on = wide || Math.abs(t - (i + 1)) < 1
        if (on && r.video.paused) r.video.play().catch(() => {})
        if (!on && !r.video.paused) r.video.pause()
      })
    }
    rooms.forEach((r) => {
      r.light.color.lerp(r.tint, ease(5))
      r.light.intensity = 190 * (1 - L * 0.93)
    })
    aim()
    renderer.render(scene, camera)
    if (first) { first = false; onReady?.() }
  }
  const sync = () => {
    const on = visible && !document.hidden
    if (on && !raf) raf = requestAnimationFrame(frame)
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; rooms.forEach((r) => r.video?.pause()) }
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
    setLit: (on) => { Lto = on ? 1 : 0 },
    dispose: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', onMove)
      rooms.forEach((r) => { if (r.video) { r.video.pause(); r.video.removeAttribute('src'); r.video.load() } })
      own.forEach((x) => x.dispose())
      Object.values(mats).forEach((x) => x.dispose())
      floor.geometry.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
