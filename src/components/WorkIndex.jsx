// 작업 목록 — 큰 평면도 + 제목 줄. 줄에 올리면 그 작업의 획이 화면이 되어 켜집니다.
//  [내용수정] src/data/projects.js / [레이아웃조정] WorkIndex.css (.wi-*)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projects } from '../data/projects'
import { useLanguage } from '../i18n/LanguageContext'
import { LAYOUT, ROOMS, roomBox, roomPath } from '../plan'
import { asset } from '../utils/asset'
import Plan from './Plan'
import './WorkIndex.css'

function Room({ i, project, on, onEnter, onLeave, onClick }) {
  const d = roomPath(i, LAYOUT.row.at[ROOMS[i].s])
  const b = roomBox(i)
  const [dx, dy] = LAYOUT.row.at[ROOMS[i].s]
  return (
    <g className={`wi-room${on ? ' is-on' : ''}`} onPointerEnter={onEnter} onPointerLeave={onLeave} onClick={onClick}>
      <path className="plan__room" fillRule="evenodd" d={d} />
      {project.mapping && (
        <>
          <clipPath id={`wi-${i}`}><path clipRule="evenodd" d={d} /></clipPath>
          <image
            href={asset(project.cover)} x={b.x + dx} y={b.y + dy} width={b.w} height={b.h}
            preserveAspectRatio="xMidYMid slice" clipPath={`url(#wi-${i})`}
          />
        </>
      )}
    </g>
  )
}

export default function WorkIndex({ headingLevel = 2 }) {
  const { lang } = useLanguage()
  const navigate = useNavigate()
  const [on, setOn] = useState(-1)
  const H = `h${headingLevel}`
  const hover = (i) => ({ onPointerEnter: () => setOn(i), onPointerLeave: () => setOn(-1) })

  return (
    <div className={`wi${on >= 0 ? ' has-on' : ''}`}>
      <Plan className="wi__plan">
        {projects.slice(0, ROOMS.length).map((p, i) => (
          <Room key={p.slug} i={i} project={p} on={on === i} {...hover(i)} onClick={() => navigate(`/projects/${p.slug}`)} />
        ))}
      </Plan>
      <ol className="wi__list">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link to={`/projects/${p.slug}`} className={`wi__row${on === i ? ' is-on' : ''}`} {...hover(i)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)}>
              <H className="wi__title display">{p.title[lang]}</H>
              <span className="wi__sub">{p.subtitle[lang]}</span>
              <span className="wi__meta">{p.categoryLabel[lang]}{p.year && <>, {p.year}</>}<br />{p.tools.join(', ')}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
