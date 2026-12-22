// 작업 목록 — 건물 단면도 + 땅에 적힌 제목. 방이나 제목에 올리면 그 방에 불이 들어옴
//  [내용수정] src/data/projects.js / [레이아웃조정] WorkIndex.css (.wi-*)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projects } from '../data/projects'
import { useLanguage } from '../i18n/LanguageContext'
import { asset } from '../utils/asset'
import Section from './Section'
import './WorkIndex.css'

const IMAGES = Object.fromEntries(projects.map((p, i) => [i, p.mapping && asset(p.cover)]))

export default function WorkIndex() {
  const { lang } = useLanguage()
  const navigate = useNavigate()
  const [on, setOn] = useState(null)
  const hover = (k) => ({ onPointerEnter: () => setOn(k), onPointerLeave: () => setOn(null) })
  const to = (k) => (k === 'desk' ? '/about' : `/projects/${projects[k].slug}`)

  return (
    <div className={`wi${on !== null ? ' has-on' : ''}`}>
      <Section detail className="wi__sec" images={IMAGES} on={on} roomProps={(k) => ({ ...hover(k), onClick: () => navigate(to(k)) })} />
      <ol className="ground wi__list">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link to={to(i)} className={`wi__row${on === String(i) ? ' is-on' : ''}`} {...hover(String(i))} onFocus={() => setOn(String(i))} onBlur={() => setOn(null)}>
              <h2 className="wi__title">{p.title[lang]}</h2>
              <span className="wi__sub">{p.subtitle[lang]}</span>
              <span className="wi__meta">{p.categoryLabel[lang]}{p.year && <>, {p.year}</>}<br />{p.tools.join(', ')}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
