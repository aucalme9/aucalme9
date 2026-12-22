// 방 하나의 단면투시도 — 상세 첫 화면, '다음 프로젝트', 소개 첫 화면.
//  먹으로 채운 건물 덩어리에서 방만 비워 내고, 뒷벽에 그 작업의 영상(없으면 작업 흐름도)을 띄움
import { useEffect, useRef } from 'react'
import { BUILDING, DEPTH, PEOPLE } from '../building'
import { useTheme } from '../theme/ThemeContext'
import { asset } from '../utils/asset'
import { drawFlow } from '../utils/drawFlow'
import { reduced } from '../utils/motion'
import { Person } from './Section'
import './RoomView.css'

function Flow({ flow, aspect }) {
  const ref = useRef(null)
  const { theme } = useTheme()
  useEffect(() => {
    let live = true
    const css = getComputedStyle(document.documentElement)
    const paint = () => live && ref.current && drawFlow(ref.current, flow, aspect, css.getPropertyValue('--c-ink').trim(), css.getPropertyValue('--c-bg').trim())
    paint()
    document.fonts?.load('38px Orbit').then(paint).catch(() => {})
    return () => { live = false }
  }, [flow, aspect, theme])
  return <canvas ref={ref} />
}

function Loop({ src, poster }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v || reduced) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" />
}

export default function RoomView({ room, project, stills, className = '' }) {
  const { w, h } = BUILDING.row.rooms[room]
  const eye = { x: w * 0.5, y: 1.65, d: Math.max(7, w * 0.62, h * 1.3) }
  const at = (x, y, z) => { const s = eye.d / (eye.d + z); return [eye.x + (x - eye.x) * s, -(eye.y + (y - eye.y) * s)] }
  const pts = (...a) => a.map((p) => at(...p).join(',')).join(' ')
  const line = (a, b, k, cls = 'rv__fine') => {
    const [x1, y1] = at(...a)
    const [x2, y2] = at(...b)
    return <line key={k} className={cls} x1={x1} y1={y1} x2={x2} y2={y2} />
  }
  const [bx0, by0] = at(0, h, DEPTH)
  const [bx1, by1] = at(w, 0, DEPTH)
  const pct = (v, all) => `${(v / all) * 100}%`
  const range = (a, b, step = 1) => { const r = []; for (let k = a; k < b; k += step) r.push(k); return r }

  return (
    <div className={`rv ${className}`} data-room={room} style={{ '--rw': w, '--rh': h }} aria-hidden="true">
      <div className={`rv__wall${stills ? ' rv__wall--pins' : ''}`} style={{ left: pct(bx0, w), top: pct(by0 + h, h), width: pct(bx1 - bx0, w), height: pct(by1 - by0, h) }}>
        {stills?.map((s) => <img key={s} src={asset(s)} alt="" loading="lazy" />)}
        {project && (project.mapping?.media
          ? <Loop src={asset(project.mapping.media)} poster={asset(project.cover)} />
          : <Flow flow={project.flow} aspect={(bx1 - bx0) / (by1 - by0)} />)}
      </div>
      <svg className="rv__svg" viewBox={`0 ${-h} ${w} ${h}`}>
        {range(1, w).map((k) => line([k, 0, 0], [k, 0, DEPTH], `a${k}`))}
        {range(1, DEPTH).map((k) => line([0, 0, k], [w, 0, k], `b${k}`))}
        {range(2, DEPTH, 2).map((k) => <polyline key={k} className="rv__fine" points={pts([0, 0, k], [0, h, k], [w, h, k], [w, 0, k])} />)}
        {[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => line([x, y, 0], [x, y, DEPTH], `c${x}-${y}`, 'rv__edge'))}
        <polygon className="rv__edge" points={pts([0, 0, DEPTH], [w, 0, DEPTH], [w, h, DEPTH], [0, h, DEPTH])} />
        {PEOPLE[room].map(([fx, z], i) => { const [x, y] = at(w * fx, 0, z); return <Person key={i} x={x} y={y} s={eye.d / (eye.d + z)} /> })}
      </svg>
    </div>
  )
}
