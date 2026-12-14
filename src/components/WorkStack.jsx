// 작업 목록 — 화면 끝까지 꽉 찬 모자이크 (홈 · 작업 페이지 공통)
//  · 첫 작업은 가로 전체, 나머지는 2열. 제목은 이미지 위 왼쪽 아래에 얹힘
//  · 카드 이미지는 상세 페이지 첫 영상 칸으로 이어지는 화면 전환 이름(view-transition-name)을 가짐
//  [내용수정] src/data/projects.js / [레이아웃조정] src/components/WorkStack.css (.ws-*)
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { asset } from '../utils/asset'
import './WorkStack.css'

function Cover({ p, lang }) {
  const [err, setErr] = useState(false)
  if (!p.cover || err) return <div className="ws__empty" />
  return (
    <img
      src={asset(p.cover)}
      alt={p.title[lang]}
      loading="lazy"
      decoding="async"
      onError={() => setErr(true)}
      style={{ viewTransitionName: `media-${p.slug}` }}
    />
  )
}

export default function WorkStack({ projects, headingLevel = 2 }) {
  const { lang } = useLanguage()
  const H = `h${headingLevel}`

  return (
    <ol className="ws">
      {projects.map((p, i) => (
        <li key={p.slug} className="ws__item" style={{ '--i': i }}>
          <Link to={`/projects/${p.slug}`} className="ws__card">
            <div className="ws__media">
              <Cover p={p} lang={lang} />
            </div>
            <div className="ws__body">
              <p className="ws__meta">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span>{p.categoryLabel[lang]}</span>
                {p.year && <span>{p.year}</span>}
              </p>
              <H className="ws__title display">{p.title[lang]}</H>
              <p className="ws__sub">{p.subtitle[lang]}</p>
              <p className="ws__tools">{p.tools.join(' / ')}</p>
              <span className="ws__go" aria-hidden="true">{strings.project.view[lang]} →</span>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  )
}
