// 홈 — 스크롤로 '이재훈'이라는 건물을 걷습니다. 글은 모두 영화 자막처럼 화면 아래 가운데에.
//   장면: 평면도 → 방 5개(작업) → 전경.  3D 는 engine.js, 문구는 strings.js → hero
//   3D 를 못 쓰는 브라우저 · '동작 줄이기' 설정에서는 Home.jsx 가 평면도와 목록을 대신 보여줌
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../../data/projects'
import { strings } from '../../i18n/strings'
import { useLanguage } from '../../i18n/LanguageContext'
import { useTheme } from '../../theme/ThemeContext'
import { ROOMS } from '../../plan'
import Plan from '../Plan'
import './Walk.css'

const WORKS = projects.slice(0, ROOMS.length)
const SCENES = WORKS.length + 1       // 평면도(0) → 작업(1…) → 전경(마지막 번호)

export default function Walk({ onFail }) {
  const { lang } = useLanguage()
  const { theme } = useTheme()
  const wrap = useRef(null)
  const view = useRef(null)
  const engine = useRef(null)
  const [scene, setScene] = useState(0)
  const [ready, setReady] = useState(false)
  const lit = theme === 'light'

  const progress = () => {
    const r = wrap.current.getBoundingClientRect()
    return Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight))) * SCENES
  }

  useEffect(() => {
    let dead = false
    import('./engine').then(({ createWalk }) => {
      if (dead) return
      engine.current = createWalk({ container: view.current, projects: WORKS, lit, onReady: () => setReady(true) })
      engine.current.setT(progress())
    }).catch(() => { if (!dead) onFail() })
    return () => { dead = true; engine.current?.dispose(); engine.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { engine.current?.setLit(lit) }, [lit])

  useEffect(() => {
    const onScroll = () => {
      const t = progress()
      engine.current?.setT(t)
      const n = Math.round(t)
      setScene(Math.abs(t - n) < 0.3 ? n : -1)     // 이동 중에는 자막을 비움
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])

  // 상단바 평면도에서 지금 있는 방을 표시
  useEffect(() => {
    const root = document.documentElement
    if (scene > 0 && scene < SCENES) root.dataset.room = scene
    else delete root.dataset.room
    return () => { delete root.dataset.room }
  }, [scene])

  // 키보드로 자막 속 링크에 도착하면 그 장면으로 이동
  const goTo = (n) => {
    if (n === scene) return
    const el = wrap.current
    window.scrollTo(0, el.offsetTop + ((el.offsetHeight - window.innerHeight) * n) / SCENES)
  }
  const cap = (n, children) => (
    <div key={n} className={`walk__cap${scene === n ? ' is-on' : ''}`} onFocus={(e) => { if (e.target.matches(':focus-visible')) goTo(n) }}>{children}</div>
  )
  const H = strings.hero

  return (
    <section className="walk" ref={wrap} style={{ '--scenes': SCENES }}>
      <div className="walk__frame">
        <div className={`walk__poster${ready ? ' is-gone' : ''}`}>
          <Plan className="walk__plan walk__plan--row" />
          <Plan layout="column" className="walk__plan walk__plan--column" />
        </div>
        <div className={`walk__view${ready ? ' is-on' : ''}`} ref={view} aria-hidden="true" />

        <h1 className="visually-hidden">{strings.profile.name}</h1>
        {cap(0, <>
          <p className="walk__line display">{H.title[lang]}</p>
          <p className="walk__sub">{H.role[lang]}</p>
          <p className="walk__sub walk__sub--dim">{H.enter[lang]} <Link to="/projects" className="link">{H.works[lang]}</Link></p>
        </>)}
        {WORKS.map((p, i) => cap(i + 1, (
          <Link to={`/projects/${p.slug}`} className="walk__work">
            <h2 className="walk__line display">{p.title[lang]}</h2>
            <span className="walk__sub">{p.subtitle[lang]}</span>
            <span className="walk__sub"><span className="link">{H.open[lang]}</span></span>
          </Link>
        )))}
        {cap(SCENES, <>
          <p className="walk__sub">{H.description[lang]}</p>
          <p className="walk__links display">
            <Link to="/projects" className="link">{strings.nav.projects[lang]}</Link>
            <Link to="/about" className="link">{strings.nav.about[lang]}</Link>
            <Link to="/contact" className="link">{strings.nav.contact[lang]}</Link>
          </p>
        </>)}
      </div>
    </section>
  )
}
