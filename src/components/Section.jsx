// 건물 단면도 SVG — 상단바 로고(작게) / 작업 목록 · 연락 · 3D 를 못 쓰는 홈(크게, detail)
import { BUILDING, HEAD, PEOPLE, PERSON, WALL, bounds } from '../building'

export function Person({ x, y, s = 1 }) {
  return (
    <g className="sec__person" transform={`translate(${x} ${y}) scale(${s} ${-s})`}>
      <polygon points={PERSON.map((p) => p.join(',')).join(' ')} />
      <ellipse cy={HEAD.y} rx={HEAD.rx} ry={HEAD.ry} />
    </g>
  )
}

// 화면이 없는 방 — 안쪽 깊이만 선으로
function Depth({ r: { x, y, w, h } }) {
  const [a, b, c, d] = [x + w * 0.24, x + w * 0.76, -(y + h * 0.82), -(y + h * 0.3)]
  return <path className="sec__line" d={`M${x} ${-y - h}L${a} ${c}H${b}L${x + w} ${-y - h}M${x} ${-y}L${a} ${d}H${b}L${x + w} ${-y}M${a} ${c}V${d}M${b} ${c}V${d}`} />
}

export default function Section({ layout = 'row', detail = false, className = '', images = {}, on = null, roomProps }) {
  const { rooms, cable } = BUILDING[layout]
  const B = bounds(rooms)
  const top = B.y1 + WALL
  return (
    <svg className={`sec ${className}`} viewBox={`${B.x0 - WALL} ${-top} ${B.x1 - B.x0 + WALL * 2} ${top + (detail ? 0 : WALL)}`} aria-hidden="true" focusable="false">
      {Object.entries(rooms).map(([k, r]) => (
        <rect key={k} className="sec__cut" x={r.x - WALL} y={-(r.y + r.h + WALL)} width={r.w + WALL * 2} height={r.h + WALL * 2} />
      ))}
      {Object.entries(rooms).map(([k, r]) => (
        <g key={k} data-r={k} className={`sec__room${on === k ? ' is-on' : ''}`} {...roomProps?.(k)}>
          <rect className="sec__void" x={r.x} y={-(r.y + r.h)} width={r.w} height={r.h} />
          {detail && !images[k] && <Depth r={r} />}
          {images[k] && <image href={images[k]} x={r.x} y={-(r.y + r.h)} width={r.w} height={r.h} preserveAspectRatio="xMidYMid slice" />}
          {detail && PEOPLE[k].map(([fx], i) => <Person key={i} x={r.x + r.w * fx} y={-r.y} />)}
        </g>
      ))}
      {detail && cable.map((p, i) => <polyline key={i} className="sec__wire" points={p.map(([x, y]) => `${x},${-y}`).join(' ')} />)}
    </svg>
  )
}
