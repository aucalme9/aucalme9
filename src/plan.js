// ═══════════════════════════════════════════════════════════════════════════
//  평면도 — '이재훈' 세 글자의 획이 곧 건물의 벽
//   · 홈 3D(walk/engine.js), 상단바 로고, 작업 목록, 상세 첫 화면이 모두 이 좌표를 씁니다.
//   · 방(ROOMS) 5개 = 작업 5개. projects.js 의 순서대로 짝지어집니다.
//   · 좌표: 글자 하나가 10×10 칸 (x 오른쪽, y 아래쪽). s = 몇 번째 글자인지.
//       ring: [중심x, 중심y, 바깥 반지름, 안쪽 반지름] / poly: 꼭짓점 목록
// ═══════════════════════════════════════════════════════════════════════════
const box = (x0, y0, x1, y1) => ({ poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] })

export const ROOMS = [
  { s: 0, shapes: [{ ring: [3.4, 5, 3.4, 2.3] }] },                                   // 이 — ㅇ
  { s: 0, shapes: [box(8.3, 0, 9.4, 10)] },                                           // 이 — ㅣ
  { s: 1, shapes: [{ poly: [                                                          // 재 — ㅈ
    [0, 1], [5.9, 1], [5.9, 2.1], [3.75, 2.1], [6.1, 8.7], [4.9, 8.7], [2.95, 3.3], [1, 8.7], [-0.2, 8.7], [2.15, 2.1], [0, 2.1],
  ] }] },
  { s: 1, shapes: [{ poly: [                                                          // 재 — ㅐ
    [6.7, 0.3], [7.7, 0.3], [7.7, 4.4], [9, 4.4], [9, 0], [10, 0], [10, 10], [9, 10], [9, 5.4], [7.7, 5.4], [7.7, 9.7], [6.7, 9.7],
  ] }] },
  { s: 2, shapes: [                                                                   // 훈 — ㅎㅜㄴ
    box(3.6, 0, 6.4, 0.8), box(0.9, 1.25, 9.1, 2.05), { ring: [5, 3.75, 1.45, 0.62] },
    { poly: [[0, 5.45], [10, 5.45], [10, 6.35], [5.5, 6.35], [5.5, 7.5], [4.5, 7.5], [4.5, 6.35], [0, 6.35]] },
    { poly: [[1, 6.95], [2, 6.95], [2, 9.1], [9.2, 9.1], [9.2, 10], [1, 10]] },
  ] },
]

// 글자 배치 — row: 가로쓰기 / column: 세로쓰기(세로로 긴 화면)
export const LAYOUT = {
  row: { w: 33, h: 10, at: [[0, 0], [11.4, 0], [23, 0]] },
  column: { w: 10, h: 33, at: [[0.3, 0], [0, 11.5], [0, 23]] },
}

const num = (n) => +n.toFixed(3)

export function shapePath({ ring, poly }, dx = 0, dy = 0) {
  if (poly) return `M${poly.map(([x, y]) => `${num(x + dx)} ${num(y + dy)}`).join('L')}Z`
  const [cx, cy, R, r] = ring
  const circle = (q) => `M${num(cx + dx - q)} ${num(cy + dy)}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`
  return circle(R) + circle(r)
}

export const roomPath = (i, [dx, dy] = [0, 0]) => ROOMS[i].shapes.map((s) => shapePath(s, dx, dy)).join('')

// 방 하나를 감싸는 사각형 (글자 안 좌표)
export function roomBox(i) {
  const xs = []
  const ys = []
  ROOMS[i].shapes.forEach(({ ring, poly }) => {
    if (ring) { const [x, y, R] = ring; xs.push(x - R, x + R); ys.push(y - R, y + R) }
    else poly.forEach(([x, y]) => { xs.push(x); ys.push(y) })
  })
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}
