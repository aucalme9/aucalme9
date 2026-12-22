// 상세 페이지 영상 칸 — 사이트에 올린 영상 파일(mp4) 또는 유튜브를 재생.
//  [미디어첨부] 값은 이 파일이 아니라 src/data/projects.js 의 video 에 입력:
//     video: { src: '/assets/.../파일.mp4', poster: '...' }        → 영상 파일 1개
//     video: { src: ['/…/1.mp4', '/…/2.mp4'], thumbs: ['/…/a.jpg', '/…/b.jpg'], poster: '...' }
//        → 여러 개: 플레이어 아래 썸네일 카드(CLIP 01 · 길이 · 진행 막대)로 전환, 끝나면 다음 영상 자동 재생
//     video: { youtubeId: '11자리ID' }                             → 유튜브 임베드
//     src 와 youtubeId 를 함께 넣으면 영상 파일(하이라이트) + 유튜브(전체 버전)를 버튼으로 전환
//  [레이아웃조정] 플레이어 비율(16:9)·테두리는 src/components/ProjectVideo.css → .project-video
import { useEffect, useRef, useState } from 'react'
import { asset } from '../utils/asset'
import { pad2 } from '../utils/format'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import './ProjectVideo.css'

const YT = 'yt'   // 탭 목록에서 유튜브 전체 버전을 가리키는 값

function YouTube({ id }) {
  return (
    <iframe
      src={`https://www.youtube.com/embed/${id}?rel=0`}
      title="Project video"
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  )
}

// 초 → 00:15
const mmss = (t) => (Number.isFinite(t) ? `${pad2(Math.floor(t / 60))}:${pad2(Math.round(t % 60))}` : '--:--')

// 영상 길이만 미리 읽기 (파일 앞부분의 정보만 받음)
function useDurations(files) {
  const [d, setD] = useState({})
  useEffect(() => {
    const els = files.map((f) => {
      const v = document.createElement('video')
      v.preload = 'metadata'
      v.onloadedmetadata = () => setD((p) => ({ ...p, [f]: v.duration }))
      v.src = asset(f)
      return v
    })
    return () => els.forEach((v) => { v.removeAttribute('src'); v.load() })
  }, [files.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  return d
}

// [내용수정] 버튼·안내 문구는 strings.js → project.video
export default function ProjectVideo({ youtubeId, src, poster, thumbs = [] }) {
  const { lang } = useLanguage()
  const T = strings.project.video
  const files = Array.isArray(src) ? src : src ? [src] : []
  // 탭: 영상 파일들 (+ 유튜브 전체 버전)
  const tabs = [...files, ...(files.length && youtubeId ? [YT] : [])]
  const [i, setI] = useState(0)
  const [missing, setMissing] = useState(false)   // 파일이 아직 올라오지 않은 영상
  const videoRef = useRef(null)
  const bars = useRef([])                  // 카드별 진행 막대 — 재생 중엔 리렌더 없이 직접 갱신
  const clips = files.length > 1           // 여러 편이면 썸네일 카드 방식
  const cards = clips && !youtubeId        // 썸네일 카드를 쓰는 경우
  const dur = useDurations(clips ? files : [])
  const setBar = (n, v) => { const el = bars.current[n]; if (el) el.style.transform = `scaleX(${v})` }

  const go = (n) => {
    setI(n)
    setMissing(false)
    bars.current.forEach((_, k) => setBar(k, 0))
    if (tabs[n] !== YT) requestAnimationFrame(() => videoRef.current?.play().catch(() => {}))
  }
  const tabLabel = (t, n) => {
    if (t === YT) return T.full[lang]
    if (youtubeId && files.length === 1) return T.highlight[lang]
    return `${T.clip[lang]} ${n + 1}`
  }

  if (files.length) {
    const cur = tabs[i]
    return (
      <div className="project-video-wrap">
        <div className={`project-video${missing ? ' is-missing' : ''}`}>
          {cur === YT ? (
            <YouTube id={youtubeId} />
          ) : (
            // preload="metadata": 재생을 누르기 전에는 영상 전체를 받지 않음
            <video
              ref={videoRef}
              key={cur}
              src={asset(cur)}
              poster={i === 0 ? asset(poster) : undefined}
              controls={!missing}
              onError={() => setMissing(true)}
              playsInline
              preload="metadata"
              onEnded={() => { if (i < files.length - 1) go(i + 1) }}
              onTimeUpdate={clips ? (e) => setBar(i, e.currentTarget.currentTime / (e.currentTarget.duration || 1)) : undefined}
            />
          )}
          {missing && <p className="project-video__missing">{T.empty[lang]}</p>}
        </div>
        {/* 여러 편: 썸네일 카드 */}
        {cards && (
          <div className="pv-clips" role="tablist" style={{ '--n': files.length }}>
            {files.map((f, n) => {
              const on = n === i
              return (
                <button key={f} role="tab" aria-selected={on} className={`pv-clip${on ? ' is-on' : ''}`} onClick={() => go(n)}>
                  <span className="pv-clip__thumb">
                    {thumbs[n] && <img src={asset(thumbs[n])} alt="" loading="lazy" onError={(e) => { e.currentTarget.hidden = true }} />}
                    <span className="pv-clip__state">{missing ? '' : on ? T.nowPlaying[lang] : T.play[lang]}</span>
                  </span>
                  <span className="pv-clip__info">
                    <span className="pv-clip__n">{T.clip[lang]} {n + 1}</span>
                    <span className="pv-clip__t">{mmss(dur[f])}</span>
                  </span>
                  <span className="pv-clip__bar"><i ref={(el) => { bars.current[n] = el }} style={{ transform: 'scaleX(0)' }} /></span>
                </button>
              )
            })}
          </div>
        )}
        {tabs.length > 1 && !cards && (
          <div className="project-video__bar">
            <div className="project-video__parts" role="tablist">
              {tabs.map((t, n) => (
                <button key={n} role="tab" aria-selected={n === i} className="pv-tab" onClick={() => go(n)}>
                  {tabLabel(t, n)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (youtubeId) {
    return <div className="project-video"><YouTube id={youtubeId} /></div>
  }

  // 둘 다 비어 있으면 안내 박스. [내용수정] 문구는 strings.js → project.video.empty
  return <div className="project-video project-video--empty">{T.empty[lang]}</div>
}
