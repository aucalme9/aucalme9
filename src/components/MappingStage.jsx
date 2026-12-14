// ═══════════════════════════════════════════════════════════════════════════
//  프로젝트 상세 '맵핑 예시' — 왼쪽 설명(표면 전환·픽셀맵) + 오른쪽 3D 뷰어(화면 절반 이상)
//   · 3D 구조물/카메라  : src/components/mapping/mappingEngine.js
//   · 씌우는 콘텐츠      : src/components/mapping/contentSource.js
//   · 프로젝트별 값      : src/data/projects.js → mapping (media / modes)
//   · 라벨·설명 텍스트   : src/i18n/strings.js → mapping
//   · 레이아웃/색        : src/components/MappingStage.css
//  three.js 가 크기 때문에 ProjectDetail 에서 lazy 로 불러옵니다(첫 화면 로딩에 영향 없음).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from 'react'
import { strings } from '../i18n/strings'
import { useTheme } from '../theme/ThemeContext'
import { createMappingEngine, hasWebGL } from './mapping/mappingEngine'
import { createContentSource, PALETTE } from './mapping/contentSource'
import { reduced } from '../utils/motion'
import './MappingStage.css'

const ALL_MODES = ['split', 'walls', 'dome'] // 엔진이 지원하는 표면 전체
// [분류값] 기본으로 보여줄 표면 = 분할 → 3면 벽 (반구형 'dome' 은 projects.js 의 mapping.modes 에 넣을 때만)
const DEFAULT_MODES = ['split', 'walls']

// 픽셀맵 카드 — 콘텐츠 원본 위에 '어느 영역이 어느 화면으로 가는지' 구획을 겹쳐 표시
//  화면(픽셀맵)은 사이트 라이트/다크와 상관없이 항상 어두운 '모니터' 색 = contentSource 의 PALETTE
//  보일 때만 그리고, 영상 프레임·크기·구획이 바뀌었을 때만 다시 그림
function PixelMap({ source, regions }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !source) return
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    // 구획이 쓰는 세로 범위 (안 쓰는 위·아래 띠는 어둡게) — 구획이 바뀔 때만 계산
    const used = regions.reduce(
      (a, r) => ({ v0: Math.min(a.v0, r.v0), v1: Math.max(a.v1, r.v1) }),
      { v0: 1, v1: 0 },
    )
    const font = `${10 * dpr}px "Bricolage Grotesque Variable", sans-serif`
    let widths = null   // 라벨 글자 폭 (글꼴 크기가 고정이라 한 번만 잼)

    let raf = 0
    let visible = false
    let dirty = true    // 크기·구획이 바뀌어 꼭 다시 그려야 함
    let lastFrame = -1  // 마지막으로 그린 영상 시각

    // 크기는 ResizeObserver 로만 맞춤 (매 프레임 레이아웃을 읽지 않음)
    const ro = new ResizeObserver(([e]) => {
      const W = Math.max(1, Math.round(e.contentRect.width * dpr))
      const H = Math.max(1, Math.round(e.contentRect.height * dpr))
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; dirty = true }
    })
    ro.observe(canvas)

    const draw = () => {
      raf = requestAnimationFrame(draw)
      const d = source.drawable
      // 영상은 새 프레임일 때만, 이미지는 한 번만, 테스트 패턴은 매번
      if (source.kind === 'video') { if (!dirty && d.currentTime === lastFrame) return; lastFrame = d.currentTime }
      else if (source.kind === 'image' && !dirty) return
      dirty = false
      const W = canvas.width
      const H = canvas.height

      ctx.fillStyle = PALETTE.bg
      ctx.fillRect(0, 0, W, H)
      try { ctx.drawImage(d, 0, 0, W, H) } catch { /* 아직 로딩 중 */ }

      ctx.fillStyle = 'rgba(18,19,24,0.72)'
      if (regions.length) {
        ctx.fillRect(0, 0, W, (1 - used.v1) * H)
        ctx.fillRect(0, (1 - used.v0) * H, W, used.v0 * H)
      }

      // 구획선 + 라벨 (UV 의 v 는 아래가 0 → 캔버스 y 는 뒤집어서)
      ctx.strokeStyle = PALETTE.purpleLight
      ctx.lineWidth = Math.max(1, dpr)
      ctx.font = font
      ctx.textBaseline = 'top'
      widths ??= regions.map((r) => ctx.measureText(r.label).width)
      regions.forEach((r, i) => {
        const x = r.u0 * W
        const y = (1 - r.v1) * H
        const w = (r.u1 - r.u0) * W
        const h = (r.v1 - r.v0) * H
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)
        ctx.fillStyle = PALETTE.bg
        ctx.fillRect(x + 1, y + 1, widths[i] + 6 * dpr, 14 * dpr)
        ctx.fillStyle = PALETTE.text
        ctx.fillText(r.label, x + 4 * dpr, y + 3 * dpr)
      })
    }

    // 화면에 보이고 탭이 열려 있을 때만 루프를 돌림 (영상 재생 여부도 같이 알림)
    const sync = () => {
      const on = visible && !document.hidden
      source.setActive('map', on)
      if (on && !raf) { dirty = true; raf = requestAnimationFrame(draw) }
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0 }
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() })
    io.observe(canvas)
    document.addEventListener('visibilitychange', sync)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      source.setActive('map', false)
    }
  }, [source, regions])

  return <canvas ref={canvasRef} className="mapping-card__pixelmap" aria-hidden="true" />
}

const timeOf = (theme) => (theme === 'light' ? 'day' : 'night')

export default function MappingStage({ project, lang }) {
  const t = strings.mapping
  const cfg = project.mapping || {}
  const modes = (cfg.modes || DEFAULT_MODES).filter((m) => ALL_MODES.includes(m))
  const initialMode = modes[0] || 'split'
  const [mode, setMode] = useState(initialMode)
  // 처음 환경은 사이트 모드를 따름: 다크 → 'night' / 라이트 → 'day'. 뷰어의 DAY / NIGHT 버튼으로 따로 전환 가능
  const { theme } = useTheme()
  const [time, setTime] = useState(() => timeOf(theme))
  const [source, setSource] = useState(null)   // 엔진이 만들어지면 채워짐
  const [webgl] = useState(() => hasWebGL())
  const viewportRef = useRef(null)
  const engineRef = useRef(null)

  // 엔진 생성/정리 — 프로젝트(media)가 바뀔 때만 다시 만듦 (상세 페이지에서 프로젝트별로 새로 마운트됨)
  useEffect(() => {
    if (!webgl || !viewportRef.current) return
    const src = createContentSource({ media: cfg.media, label: `P.${project.index}` })
    const engine = createMappingEngine({
      container: viewportRef.current,
      source: src,
      modes,
      initialMode,
      initialTime: time,
      reducedMotion: reduced,
    })
    engineRef.current = engine
    setSource(src)
    return () => {
      engine.dispose()
      src.dispose()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webgl, project.slug, cfg.media])

  // 현재 표면의 구획 (픽셀맵용) — 엔진이 표면마다 같은 배열을 돌려줌
  const regions = source ? engineRef.current?.getRegions(mode) || [] : []

  const selectMode = (m) => {
    setMode(m)
    engineRef.current?.setMode(m)
  }

  useEffect(() => {
    const t2 = timeOf(theme)
    setTime(t2)
    engineRef.current?.setTime(t2)
  }, [theme])

  const toggleTime = () => {
    const next = time === 'night' ? 'day' : 'night'
    setTime(next)
    engineRef.current?.setTime(next)
  }

  const info = t.modes[mode]
  const sourceLabel = cfg.media ? t.sourceMedia : t.sourceTest

  return (
    <section className="mapx" aria-label={t.label[lang]}>
      {/* ── 왼쪽: 제목 / 설명 / 표면 전환 / 표면 정보 / 픽셀맵 ── */}
      <div className="mapx__text">
        <p className="mapx__intro">{t.intro[lang]}</p>

        <div className="mapx__info">
          <p className="mapx__name">{info.name[lang]}</p>
          <p className="mapx__desc">{info.desc[lang]}</p>
          <ul className="mapx__facts">
            {info.facts.map((f) => (
              <li key={f.k.en}><span>{f.k[lang]}</span><span>{f.v}</span></li>
            ))}
          </ul>
        </div>

        <div className="mapx__map">
          {webgl && source ? (
            <PixelMap source={source} regions={regions} />
          ) : (
            <div className="mapping-card__pixelmap mapping-card__pixelmap--empty" />
          )}
          <p className="mapx__map-cap">{t.pixelMap[lang]}</p>
        </div>
      </div>

      {/* ── 오른쪽: 3D 뷰어 ── */}
      <figure className="mapx__fig">
        <div className="mapping__stage">
          <div className="mapping__viewport" ref={viewportRef}>
            {!webgl && <div className="mapping__fallback">{t.noWebgl[lang]}</div>}
          </div>

          {/* 좌상단 — 현재 표면 라벨 + 바로 아래 표면 전환 버튼 */}
          <div className="mapping__corner">
            {modes.length > 1 && (
              <div className="mapping__modes" role="tablist" aria-label={t.surfaces[lang]}>
                {modes.map((m) => (
                  <button
                    key={m}
                    role="tab"
                    aria-selected={mode === m}
                    className="mapping__mode"
                    onClick={() => selectMode(m)}
                  >
                    {t.modes[m].tab[lang]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {webgl && (
            <div className="mapping__zoom">
              <button className="mapping__btn" onClick={() => engineRef.current?.zoom(0.8)} aria-label={t.zoomIn[lang]}>+</button>
              <button className="mapping__btn" onClick={() => engineRef.current?.zoom(1.25)} aria-label={t.zoomOut[lang]}>−</button>
              <button className="mapping__btn mapping__btn--reset" onClick={() => engineRef.current?.resetView()} aria-label={t.reset[lang]}>⟲</button>
              <button
                className={`mapping__btn mapping__btn--time is-${time}`}
                onClick={toggleTime}
                aria-label={time === 'night' ? t.toDay[lang] : t.toNight[lang]}
                aria-pressed={time === 'day'}
              >
                <span aria-hidden="true">{time === 'night' ? '☾' : '☀'}</span>
                <span>{t[time][lang]}</span>
              </button>
            </div>
          )}

          <div className="mapping__hint">
            <span>{t.hint[lang]}</span>
            <span className="mapping__hint-src">{sourceLabel[lang]}</span>
          </div>
        </div>
      </figure>
    </section>
  )
}
