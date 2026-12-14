// ═══════════════════════════════════════════════════════════════════════════
//  상세 페이지 '프로세스 노드 그래프' — TouchDesigner 노드 에디터처럼 작업 흐름을 표시
//   · 노드는 마우스(터치)로 끌어서 옮길 수 있음
//   · 연결선 위로 신호가 흐르고, 노드에 올리면 연결된 선이 강조됨
//   · 뒤로 돌아가는 연결(예: 출력 → 관람객)은 그래프 아래쪽으로 돌아가는 곡선
//  [내용수정] 노드·연결은 src/data/projects.js 의 각 프로젝트 flow
//     nodes: [{ id, label, sub: { ko, en }, col, row, type }]   type: 'source' | 'process' | 'output'
//     edges: [['출발 id', '도착 id'], ...]
//  [레이아웃조정] src/components/ProcessGraph.css (.pg-*) — 노드 크기는 아래 NODE
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from 'react'
import { pad2 } from '../utils/format'
import './ProcessGraph.css'

const NODE = { w: 172, h: 74 }   // 노드 박스 크기(px) — CSS .pg-node 와 같게
const ROW_H = 112                // 행 간격(px)
const PAD = 28                   // 가장자리 여백(px)
const MIN_W = 1040               // 이보다 좁으면 가로 스크롤 (5칸 기준 노드 간격이 노드 폭보다 넓게)

// 격자 위치(col, row) → 실제 좌표
function layout(nodes, width) {
  const cols = Math.max(...nodes.map((n) => n.col)) + 1
  const step = cols > 1 ? (width - PAD * 2 - NODE.w) / (cols - 1) : 0
  const pos = {}
  nodes.forEach((n) => { pos[n.id] = { x: PAD + n.col * step, y: PAD + n.row * ROW_H } })
  return pos
}

export default function ProcessGraph({ flow, lang }) {
  const fieldRef = useRef(null)
  const [width, setWidth] = useState(MIN_W)
  const [dragged, setDragged] = useState(null)   // 사용자가 노드를 옮긴 뒤의 배치 (있으면 폭이 바뀌어도 그대로)
  const [hover, setHover] = useState(null)
  const drag = useRef(null)

  const auto = useMemo(() => layout(flow.nodes, width), [flow.nodes, width])
  const pos = dragged ?? auto

  const colOf = useMemo(() => Object.fromEntries(flow.nodes.map((n) => [n.id, n.col])), [flow.nodes])
  const rows = Math.max(...flow.nodes.map((n) => n.row)) + 1
  const hasBack = flow.edges.some(([a, b]) => a in colOf && b in colOf && colOf[b] <= colOf[a])
  const height = PAD * 2 + (rows - 1) * ROW_H + NODE.h + (hasBack ? 44 : 0)

  // 폭 변화에 맞춰 배치
  useEffect(() => {
    const el = fieldRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(MIN_W, Math.round(e.contentRect.width))))
    ro.observe(el)
    // 화면 밖이면 선 위 신호 애니메이션을 멈춤 (리렌더 없이 class 만)
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting))
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [])

  // 드래그
  const onDown = (e, id) => {
    const r = fieldRef.current.getBoundingClientRect()
    drag.current = { id, ox: e.clientX - r.left - pos[id].x, oy: e.clientY - r.top - pos[id].y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    if (!drag.current) return
    const r = fieldRef.current.getBoundingClientRect()
    const { id, ox, oy } = drag.current
    const x = Math.max(0, Math.min(r.width - NODE.w, e.clientX - r.left - ox))
    const y = Math.max(0, Math.min(height - NODE.h, e.clientY - r.top - oy))
    setDragged((p) => ({ ...(p ?? pos), [id]: { x, y } }))
  }
  const onUp = () => { drag.current = null }

  // 연결선 경로 (정방향: S 곡선 / 역방향: 아래로 돌아가는 곡선)
  const paths = useMemo(() => flow.edges.map(([a, b]) => {
    const A = pos[a], B = pos[b]
    if (!A || !B) return null
    const back = colOf[b] <= colOf[a]   // 흐름상 앞 칸으로 되돌아가는 연결
    const x1 = A.x + NODE.w, y1 = A.y + NODE.h / 2
    const x2 = B.x, y2 = B.y + NODE.h / 2
    let d
    if (!back) {
      const mx = (x1 + x2) / 2
      d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`
    } else {
      // 오른쪽으로 살짝 나와 아래로 내려간 뒤, 바닥을 따라 왼쪽으로 돌아와 다시 올라감 (모서리는 둥글게)
      const yb = height - 18, r = 12, o = 20
      d = `M ${x1} ${y1} L ${x1 + o - r} ${y1} Q ${x1 + o} ${y1} ${x1 + o} ${y1 + r} L ${x1 + o} ${yb - r} Q ${x1 + o} ${yb} ${x1 + o - r} ${yb}` +
          ` L ${x2 - o + r} ${yb} Q ${x2 - o} ${yb} ${x2 - o} ${yb - r} L ${x2 - o} ${y2 + r} Q ${x2 - o} ${y2} ${x2 - o + r} ${y2} L ${x2} ${y2}`
    }
    return { key: `${a}-${b}`, d, on: hover && (hover === a || hover === b) }
  }).filter(Boolean), [flow.edges, pos, hover, height, colOf])

  return (
    <div className="pg">
      <div className="pg__scroll">
        <div
          className={`pg__field${hover ? ' is-focus' : ''}`}
          ref={fieldRef}
          style={{ height, minWidth: MIN_W }}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <svg className="pg__lines" width="100%" height={height} aria-hidden="true">
            {paths.map((p) => (
              <g key={p.key} className={p.on ? 'is-on' : ''}>
                <path d={p.d} className="pg__wire" />
                <path d={p.d} className="pg__signal" />
              </g>
            ))}
          </svg>

          {flow.nodes.map((n, i) => pos[n.id] && (
            <div
              key={n.id}
              className={`pg-node pg-node--${n.type || 'process'}${hover === n.id ? ' is-on' : ''}`}
              style={{ transform: `translate(${pos[n.id].x}px, ${pos[n.id].y}px)` }}
              onPointerDown={(e) => onDown(e, n.id)}
              onPointerEnter={() => setHover(n.id)}
              onPointerLeave={() => setHover(null)}
            >
              <div className="pg-node__head">
                <span>{n.label}</span>
                <span className="pg-node__n">{pad2(i + 1)}</span>
              </div>
              <p className="pg-node__sub">{n.sub[lang]}</p>
              <span className="pg-node__port pg-node__port--in" />
              <span className="pg-node__port pg-node__port--out" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
