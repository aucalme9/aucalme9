// 홈 — 스크롤하면 설계자의 책상에서 나온 선을 따라 건물의 방을 차례로 지나갑니다.
//   위: 단면도(engine.js) / 아래: 땅(.ground) — 글은 모두 잘린 땅 위에 적힘
//   장면: 건물 전체 → 설계자의 방 → 작업 4개 → 멀리서 본 건물. 문구는 strings.js → hero
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projects } from '../../data/projects'
import { useLanguage } from '../../i18n/LanguageContext'
import { strings } from '../../i18n/strings'
import { useTheme } from '../../theme/ThemeContext'
import './SectionWalk.css'

const LAST = projects.length + 2
const STILLS = projects.flatMap((p) => (p.gallery || []).slice(0, 4))
const portrait = window.matchMedia('(orientation: portrait)')

export default function SectionWalk({ onFail }) {
  const { lang } = useLanguage()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const wrap = useRef(null)
  const view = useRef(null)
  const engine = useRef(null)
  const scale = useRef(null)
  const [scene, setScene] = useState(0)
  const [ready, setReady] = useState(false)
  const [over, setOver] = useState(null)      // 전체 장면에서 마우스가 놓인 방
  const [layout, setLayout] = useState(() => (portrait.matches ? 'column' : 'row'))
  const lit = theme === 'light'
  const H = strings.hero

  const progress = () => {
    const r = wrap.current.getBoundingClientRect()
    return Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight))) * LAST
  }

  useEffect(() => {
    const f = () => setLayout(portrait.matches ? 'column' : 'row')
    portrait.addEventListener('change', f)
    return () => portrait.removeEventListener('change', f)
  }, [])

  useEffect(() => {
    let dead = false
    setReady(false)
    import('./engine').then(({ createSection }) => {
      if (dead) return
      engine.current = createSection({
        container: view.current, layout, projects, stills: STILLS, lit,
        onReady: () => setReady(true),
        onScale: (s) => { if (scale.current) scale.current.textContent = `1:${Math.round(s)}` },
      })
      engine.current.jump(progress())
    }).catch(() => { if (!dead) onFail() })
    return () => { dead = true; engine.current?.dispose(); engine.current = null }
  }, [layout]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { engine.current?.setLit(lit) }, [lit])

  useEffect(() => {
    const onScroll = () => {
      const t = progress()
      engine.current?.setT(t)
      setScene(Math.round(t))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (scene > 0 && scene < LAST) root.dataset.room = scene === 1 ? 'desk' : scene - 2
    else delete root.dataset.room
    return () => { delete root.dataset.room }
  }, [scene])

  const goTo = (n) => {
    if (n === scene) return
    const el = wrap.current
    window.scrollTo(0, el.offsetTop + ((el.offsetHeight - window.innerHeight) * n) / LAST)
  }

  // 방을 가리키면 이름이 뜨고, 누르면 들어감 (키보드는 아래 글의 링크로 같은 곳에 갈 수 있음)
  const pick = (e) => {
    const r = view.current.getBoundingClientRect()
    return engine.current?.roomAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) ?? null
  }
  const open = (e) => {
    const k = pick(e)
    if (k !== null) navigate(k === 'desk' ? '/about' : `/projects/${projects[k].slug}`)
  }
  const overName = over === null ? '' : over === 'desk' ? strings.about.title[lang] : projects[over]?.title[lang]

  const cap = (n, children) => (
    <div key={n} className={`sw__cap${scene === n ? ' is-on' : ''}`} onFocus={() => goTo(n)}>{children}</div>
  )

  return (
    <div className="sw" ref={wrap} style={{ '--n': LAST }}>
      <div className="sw__frame">
        <div
          ref={view} className={`sw__view${ready ? ' is-on' : ''}${over !== null ? ' is-over' : ''}`} aria-hidden="true"
          data-snap={overName || undefined}
          onPointerMove={(e) => { if (e.pointerType === 'mouse') setOver(pick(e)) }} onPointerLeave={() => setOver(null)} onClick={open}
        />
        <div className="ground sw__ground">
          {cap(0, <>
            <h1 className="sw__title">{H.name[lang]}</h1>
            <div className="sw__side">
              <p className="sw__line">{H.title[lang]}</p>
              <p>{H.role[lang]}</p>
              <p className="sw__dim">{H.enter[lang]}</p>
            </div>
          </>)}
          {cap(1, <>
            <p className="sw__title">{H.desk[lang]}</p>
            <div className="sw__side">
              <p className="sw__line sw__line--s">{H.description[lang]}</p>
              <Link className="link" to="/about">{strings.about.title[lang]}</Link>
            </div>
          </>)}
          {projects.map((p, i) => cap(i + 2, <>
            <h2 className="sw__title">{p.title[lang]}</h2>
            <div className="sw__side">
              <p className="sw__line sw__line--s">{p.subtitle[lang]}</p>
              <Link className="link" to={`/projects/${p.slug}`} aria-label={`${H.open[lang]}: ${p.title[lang]}`}>{H.open[lang]}</Link>
            </div>
          </>))}
          {cap(LAST, (
            <nav className="sw__links" aria-label={strings.nav.home[lang]}>
              {['projects', 'about', 'contact'].map((k) => <Link key={k} className="sw__title" to={`/${k}`}>{strings.nav[k][lang]}</Link>)}
            </nav>
          ))}
          <p className="sw__scale"><span>{H.scale[lang]}</span> <b ref={scale}>1:100</b></p>
        </div>
      </div>
    </div>
  )
}
