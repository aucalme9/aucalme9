// 작업 목록 — 스크롤하면 카드가 한 장씩 위로 쌓이는 방식 (홈 · 작업 페이지 공통)
//  · 카드는 화면 위쪽에 붙어 멈추고(sticky), 다음 카드가 덮을수록 뒤 카드가 살짝 작아지며 어두워짐
//  · 카드 이미지는 상세 페이지 첫 영상 칸으로 이어지는 화면 전환 이름(view-transition-name)을 가짐
//  [내용수정] src/data/projects.js / [레이아웃조정] src/components/WorkStack.css (.ws-*)
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { asset } from '../utils/asset'
import { reduced } from '../utils/motion'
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
  const listRef = useRef(null)
  const H = `h${headingLevel}`

  // 덮인 정도(0–1)를 --cover 로 — 스크롤 중에만 계산, 화면 밖이면 쉼
  useEffect(() => {
    const list = listRef.current
    if (!list || reduced) return
    const items = [...list.children]
    let raf = 0
    let on = false
    const frame = () => {
      raf = 0
      const r = items.map((el) => el.getBoundingClientRect())
      const tops = items.map((el) => parseFloat(getComputedStyle(el).top) || 0)
      items.forEach((el, i) => {
        const next = r[i + 1]
        const c = next ? Math.max(0, Math.min(1, 1 - (next.top - tops[i]) / r[i].height)) : 0
        el.style.setProperty('--cover', c.toFixed(3))
      })
    }
    const onScroll = () => { if (on && !raf) raf = requestAnimationFrame(frame) }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; onScroll() })
    io.observe(list)
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [projects])

  return (
    <ol className="ws" ref={listRef}>
      {projects.map((p, i) => (
        <li key={p.slug} className="ws__item" style={{ '--i': i }}>
          <Link to={`/projects/${p.slug}`} className="ws__card">
            <div className="ws__media">
              <Cover p={p} lang={lang} />
            </div>
            <div className="ws__body">
              <div className="chips">
                <span className="chip">{p.categoryLabel[lang]}</span>
                {p.year && <span className="chip">{p.year}</span>}
              </div>
              <H className="ws__title display">{p.title[lang]}</H>
              <p className="ws__sub">{p.subtitle[lang]}</p>
              <p className="ws__tools muted">{p.tools.join(', ')}</p>
              <span className="pill ws__go">{strings.project.view[lang]}</span>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  )
}
