import { lazy, Suspense, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { getProjectBySlug, projects } from '../data/projects'
import { ROOMS } from '../plan'
import ProjectVideo from '../components/ProjectVideo'
import ProcessGraph from '../components/ProcessGraph'
import RoomShape from '../components/RoomShape'
import WhenNear from '../components/WhenNear'
import { asset } from '../utils/asset'
import './ProjectDetail.css'

// 맵핑 예시 3D 뷰어 — three.js 가 무거워서 가까이 스크롤했을 때만 따로 불러옴
const MappingStage = lazy(() => import('../components/MappingStage'))

// 프로젝트 상세 — 이름(이재훈) 건물 안의 방 하나
//  1) 획 모양 화면 + 제목   2) 영상 (화면 전체 폭)   3) 핵심 내용 · 역할 · 결과물 · 도구
//  4) 설치한다면 — 맵핑 예시 3D 뷰어   5) 작업 노트 + 스틸컷 3장   6) 작업 흐름 그래프   7) 다음 프로젝트
//  본문은 벽(.axis)을 사이에 두고 제목 | 글 로 나뉘고, 벽의 위치는 방마다 다름 → 아래 WALLS
//  [내용수정] src/data/projects.js / 제목들은 strings.js → project.* , projectSections.*
//  [레이아웃조정] src/pages/ProjectDetail.css (.pd-*)

// 방마다 벽이 서는 자리 (화면 폭 %) — 건물의 왼쪽 방은 왼쪽에, 오른쪽 방은 오른쪽에. flip = 글이 벽 왼쪽
const WALLS = [
  { ax: '22%' }, { ax: '27%' }, { ax: '33%' }, { ax: '66%', flip: true }, { ax: '73%', flip: true },
]

const has = (v) => !!(v && (v.ko || v.en))   // {ko, en} 이 채워져 있는지 (빈 값이면 숨김)

export default function ProjectDetail() {
  const { slug } = useParams()
  const { lang } = useLanguage()
  const project = getProjectBySlug(slug)
  const at = projects.indexOf(project)
  const room = at % ROOMS.length

  // 상단바 평면도에 현재 위치 표시
  useEffect(() => {
    if (at < 0) return
    document.documentElement.dataset.room = room + 1
    return () => { delete document.documentElement.dataset.room }
  }, [at, room])

  if (!project) return <Navigate to="/projects" replace />

  const f = project.fields || {}
  const L = strings.project
  const S = strings.projectSections
  const next = project.nextProject ? getProjectBySlug(project.nextProject) : null
  const stills = (project.gallery || []).slice(0, 3)   // 앞에서 3장 (순서는 projects.js 의 gallery)
  const { ax, flip } = WALLS[room]
  const mapLoading = <div className="pd-loading">{L.mappingLoading[lang]}</div>

  const row = (k, v, { H = 'h2', lead } = {}) => (
    <section className={`axis${flip ? ' axis--flip' : ''}`} key={k.en}>
      <H className={`axis__k${lead ? ' visually-hidden' : ''}`}>{k[lang]}</H>
      <div className={`axis__v${lead ? ' pd-lead' : ''}`}>{typeof v === 'string' ? <p>{v}</p> : v}</div>
    </section>
  )
  const text = (k, field) => has(field) && row(k, field[lang])
  const still = (i) => stills[i] && (
    <figure className={`pd-still pd-still--${i + 1}`}>
      <img src={asset(stills[i])} alt={`${project.title[lang]}, ${i + 1}`} loading="lazy" decoding="async" />
    </figure>
  )

  return (
    <article className={`pd${flip ? ' pd--flip' : ''}`} style={{ '--ax': ax }}>
      <header className={`pd-open pd-open--${room + 1}`}>
        <RoomShape key={project.slug} room={room} project={project} className="pd-open__room" />
        <div className="pd-open__text">
          <h1 className="pd-title">{project.title[lang]}</h1>
          <p className="pd-sub">{project.subtitle[lang]}</p>
          <p className="pd-cat">{project.categoryLabel[lang]}{project.year && `, ${project.year}`}</p>
        </div>
      </header>

      <figure className="pd-media">
        {project.video
          ? <ProjectVideo key={project.slug} {...project.video} />
          : <img className="pd-cover" src={asset(project.cover)} alt={project.title[lang]} />}
      </figure>

      {has(f.overview) && row(L.overview, f.overview[lang], { lead: true })}
      {text(L.role, project.role)}
      {text(L.result, f.result)}
      {row(L.tools, project.tools.join(', '))}

      {project.mapping && (
        <WhenNear key={project.slug} placeholder={mapLoading}>
          <Suspense fallback={mapLoading}>
            <MappingStage project={project} lang={lang} title={S.mapping[lang]} flip={flip} />
          </Suspense>
        </WhenNear>
      )}

      {still(0)}
      {text(L.statement, f.statement)}
      {text(L.concept, f.concept)}
      {still(1)}
      {f.keyWork?.length > 0 && row(L.keyWork, (
        <ul className="pd-key">{f.keyWork.map((it, i) => <li key={i}>{it[lang]}</li>)}</ul>
      ))}
      {text(L.process, f.process)}
      {still(2)}

      {project.flow && (
        <section className="pd-flow">
          <div className="pd-flow__head">
            <h2>{S.process[lang]}</h2>
            <p>{L.flow[lang]}</p>
          </div>
          <ProcessGraph key={project.slug} flow={project.flow} lang={lang} />
        </section>
      )}

      {next && (
        <nav className="pd-next" aria-label={L.nextProject[lang]}>
          <Link to={`/projects/${next.slug}`} className="pd-next__link">
            <RoomShape key={next.slug} room={projects.indexOf(next) % ROOMS.length} project={next} className="pd-next__room" />
            <span className="pd-next__text">
              <span className="pd-next__k">{L.nextProject[lang]}</span>
              <span className="pd-title display">{next.title[lang]}</span>
              <span className="pd-sub">{next.subtitle[lang]}</span>
            </span>
          </Link>
        </nav>
      )}
    </article>
  )
}
