// ═══════════════════════════════════════════════════════════════════════════
//  홈 첫 화면 — 이름 글자 안에서 프로젝트 영상이 재생되는 '스크린'
//   · 글자 = 구멍: 흰(라이트)/검은(다크) 판 위에 글자 모양으로 영상이 비침 (mix-blend-mode)
//   · 마우스 가까운 글자는 넓고 굵어지고, 먼 글자는 좁아짐 (가변 글꼴의 wdth / wght 축)
//     줄 전체 폭은 거의 그대로 유지되도록 평균값을 맞춤
//   · 아래 버튼으로 글자 속 영상을 프로젝트별로 바꿀 수 있음
//  [내용수정] 이름 줄 = strings.js → profile.display / 문장 = hero.*
//  [영상] 각 프로젝트의 mapping.media (짧은 저용량 mp4) 를 사용, 포스터는 cover
//  [레이아웃조정] src/components/Hero.css (.hx-*)
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { projects } from '../data/projects'
import { asset } from '../utils/asset'
import { reduced } from '../utils/motion'
import './Hero.css'

// [움직임 세기] 글자 폭(wdth 75–100) · 굵기(wght 200–800)
const TYPE = { rest: 84, min: 75, max: 100, spread: 46, wRest: 560, wGain: 240, reach: 0.11 }
const REEL = projects.filter((p) => p.mapping?.media)
const ROW_MIN = 760   // 판 너비가 이 이상이면 이름을 한 줄로
const GAP = 0.2      // 한 줄일 때 단어 사이 (글자 크기 배수) — Hero.css 의 .is-row gap 과 같게

// 줄 하나 — 글자마다 span (가변 축 값은 --w / --g 로 받음)
function Line({ word, from }) {
  return (
    <span className="hx__line">
      {[...word].map((c, i) => <span key={i} className="hx__ch" style={{ '--i': from + i }}>{c}</span>)}
    </span>
  )
}

export default function Hero() {
  const { lang } = useLanguage()
  const [cur, setCur] = useState(0)
  const stageRef = useRef(null)
  const typeRef = useRef(null)
  const videoRef = useRef(null)
  const words = strings.profile.display
  const p = REEL[cur]

  // 글자 크기 — 넓은 화면은 한 줄, 좁은 화면은 단어마다 한 줄로 판 너비에 꼭 맞게
  //  (등장 애니메이션 중에도 정확하도록, 움직이지 않는 숨은 측정용 글자로 잼)
  useEffect(() => {
    const stage = stageRef.current
    const type = typeRef.current
    if (!stage || !type) return
    const fit = () => {
      const ms = [...type.querySelectorAll('.hx__measure')].map((m) => m.getBoundingClientRect().width)
      const cs = getComputedStyle(type)
      const avail = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const row = stage.clientWidth >= ROW_MIN
      const need = row ? ms.reduce((a, b) => a + b, 0) + GAP * 100 * (ms.length - 1) : Math.max(...ms)
      type.classList.toggle('is-row', row)
      if (need > 0) type.style.setProperty('--fs', `${((100 * avail) / need - 0.5).toFixed(2)}px`)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [])

  // 커서 → 글자별 폭·굵기 (읽기를 모두 끝낸 뒤 쓰기)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || reduced) return
    const chars = [...stage.querySelectorAll('.hx__ch')]
    const lines = [...stage.querySelectorAll('.hx__line')].map((l) => [...l.querySelectorAll('.hx__ch')])
    let raf = 0
    let pt = null
    const cur = new Map(chars.map((c) => [c, { w: TYPE.rest, g: TYPE.wRest }]))

    const frame = () => {
      raf = 0
      const r = stage.getBoundingClientRect()
      const reach = r.width * TYPE.reach
      const centers = chars.map((c) => { const b = c.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] })
      let moving = false
      let k = 0
      lines.forEach((line) => {
        const g = line.map(() => {
          if (!pt) return 0
          const [cx, cy] = centers[k++]
          const d = Math.hypot(cx - pt.x, (cy - pt.y) * 0.6)
          return Math.exp(-(d * d) / (reach * reach))
        })
        const mean = g.reduce((a, b) => a + b, 0) / g.length
        line.forEach((el, i) => {
          const s = cur.get(el)
          const tw = Math.max(TYPE.min, Math.min(TYPE.max, TYPE.rest + TYPE.spread * (g[i] - mean)))
          const tg = TYPE.wRest + TYPE.wGain * g[i]
          s.w += (tw - s.w) * 0.18
          s.g += (tg - s.g) * 0.18
          if (Math.abs(tw - s.w) > 0.05 || Math.abs(tg - s.g) > 0.5) moving = true
          el.style.setProperty('--w', s.w.toFixed(2))
          el.style.setProperty('--g', s.g.toFixed(1))
        })
      })
      if (moving) raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }
    const onMove = (e) => { if (e.pointerType === 'touch') return; pt = { x: e.clientX, y: e.clientY }; kick() }
    const onLeave = () => { pt = null; kick() }
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // 화면 밖·탭 숨김이면 영상 정지 (동작 줄이기 설정이면 처음부터 재생하지 않음)
  useEffect(() => {
    const v = videoRef.current
    if (!v || reduced) return
    let visible = true
    const sync = () => { if (visible && !document.hidden) v.play().catch(() => {}); else v.pause() }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() })
    io.observe(v)
    document.addEventListener('visibilitychange', sync)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync) }
  }, [cur])

  const [l1, l2] = strings.hero.title[lang].split('\n')

  return (
    <section className="hx">
      <div className="container">
        <h1 className="visually-hidden">{strings.profile.name}</h1>

        <div className="hx__stage" ref={stageRef}>
          {p && (
            <div className="hx__media"><video
              ref={videoRef}
              key={p.slug}
              className="hx__video"
              src={asset(p.mapping.media)}
              poster={asset(p.cover)}
              muted
              loop
              playsInline
              autoPlay={!reduced}
              preload="auto"
              aria-hidden="true"
            /></div>
          )}
          <div className="hx__type display" ref={typeRef} aria-hidden="true">
            {words.map((w, i) => <Line key={w} word={w} from={words.slice(0, i).join('').length} />)}
            {words.map((w) => <span key={w} className="hx__measure">{w}</span>)}
          </div>
        </div>

        <div className="hx__foot">
          <p className="hx__statement">
            {l1}<br />{l2}
          </p>
          <div className="hx__side">
            <p className="hx__role">{strings.hero.role[lang]}</p>
            <p className="hx__desc muted">{strings.hero.description[lang]}</p>

            {REEL.length > 1 && (
              <div className="hx__reel">
                <span className="hx__reel-label muted">{strings.hero.footage[lang]}</span>
                <div className="chips" role="group" aria-label={strings.hero.footage[lang]}>
                  {REEL.map((r, i) => (
                    <button key={r.slug} type="button" className="pill hx__pick" aria-pressed={i === cur} onClick={() => setCur(i)}>
                      {r.title[lang]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="hx__cta">
              <Link to="/projects" className="pill pill--beam">{strings.hero.works[lang]}</Link>
              {p && <Link to={`/projects/${p.slug}`} className="pill">{strings.hero.open[lang]}: {p.title[lang]}</Link>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
