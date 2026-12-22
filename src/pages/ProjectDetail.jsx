import { lazy, Suspense, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { getProjectBySlug, projects } from '../data/projects'
import ProjectVideo from '../components/ProjectVideo'
import ProcessGraph from '../components/ProcessGraph'
import RoomView from '../components/RoomView'
import Dim from '../components/Dim'
import WhenNear from '../components/WhenNear'
import { asset } from '../utils/asset'
import './ProjectDetail.css'

// 맵핑 예시 3D 뷰어 — three.js 가 무거워서 가까이 스크롤했을 때만 따로 불러옴
const MappingStage = lazy(() => import('../components/MappingStage'))

// 프로젝트 상세 — 건물의 방 하나, 도면 한 장
//  1) 방의 단면투시도 + 제목   2) 영상 (화면 전체 폭)   3) 설치한다면 — 맵핑 예시 3D 뷰어
//  4) 왼쪽: 핵심 내용 · 작업 노트 · 치수를 적은 스틸컷 3장 / 오른쪽: 따라오는 표제란(분류·연도·역할·결과물·도구·도면 번호)
//  5) 작업 흐름 그래프   6) 다음 프로젝트
//  [내용수정] src/data/projects.js / 제목들은 strings.js → project.* , projectSections.*
//  [레이아웃조정] src/pages/ProjectDetail.css (.pd-*)

const has = (v) => !!(v && (v.ko || v.en))   // {ko, en} 이 채워져 있는지 (빈 값이면 숨김)

export default function ProjectDetail() {
  const { slug } = useParams()
  const { lang } = useLanguage()
  const project = getProjectBySlug(slug)
  const at = projects.indexOf(project)

  // 상단바 단면도에 현재 위치 표시
  useEffect(() => {
    if (at < 0) return
    document.documentElement.dataset.room = at
    return () => { delete document.documentElement.dataset.room }
  }, [at])

  if (!project) return <Navigate to="/projects" replace />

  const f = project.fields || {}
  const L = strings.project
  const M = strings.projectMeta
  const S = strings.projectSections
  const next = project.nextProject ? getProjectBySlug(project.nextProject) : null
  const stills = (project.gallery || []).slice(0, 3)   // 앞에서 3장 (순서는 projects.js 의 gallery)
  const mapLoading = <div className="pd-loading">{L.mappingLoading[lang]}</div>

  const note = (k, body) => <section className="pd-note" key={k.en}><h2>{k[lang]}</h2>{body}</section>
  const text = (k, field) => has(field) && note(k, <p>{field[lang]}</p>)
  const still = (i) => stills[i] && (
    <Dim as="figure" className={`pd-still pd-still--${i + 1}`}>
      <img src={asset(stills[i])} alt={`${project.title[lang]}, ${i + 1}`} loading="lazy" decoding="async" />
    </Dim>
  )
  const cell = (k, v) => v && <div><dt>{k[lang]}</dt><dd>{v}</dd></div>

  return (
    <article className="pd">
      <header className="ground pd-open">
        <RoomView key={project.slug} room={at} project={project} className="pd-open__room" />
        <div className="pd-open__text">
          <h1 className="pd-title">{project.title[lang]}</h1>
          <p className="pd-sub">{project.subtitle[lang]}</p>
        </div>
      </header>

      <figure className="pd-media">
        {project.video
          ? <ProjectVideo key={project.slug} {...project.video} />
          : <img className="pd-cover" src={asset(project.cover)} alt={project.title[lang]} />}
      </figure>

      {project.mapping && (
        <WhenNear key={project.slug} placeholder={mapLoading}>
          <Suspense fallback={mapLoading}>
            <MappingStage project={project} lang={lang} title={S.mapping[lang]} />
          </Suspense>
        </WhenNear>
      )}

      <div className="pd-sheet">
        <div className="pd-draw">
          {has(f.overview) && <p className="pd-lead">{f.overview[lang]}</p>}
          {still(0)}
          {text(L.statement, f.statement)}
          {text(L.concept, f.concept)}
          {still(1)}
          {f.keyWork?.length > 0 && note(L.keyWork, <ul className="pd-key">{f.keyWork.map((it, i) => <li key={i}>{it[lang]}</li>)}</ul>)}
          {text(L.process, f.process)}
          {still(2)}
        </div>
        <dl className="pd-block">
          {cell(M.titleLabel, <span className="pd-block__title">{project.title[lang]}</span>)}
          {cell(M.categoryLabel, project.categoryLabel[lang])}
          {cell(M.yearLabel, project.year)}
          {cell(L.role, has(project.role) && project.role[lang])}
          {cell(L.result, has(f.result) && f.result[lang])}
          {cell(L.tools, project.tools.join(', '))}
          {cell(M.sheetLabel, <span className="pd-block__no">{at + 1}/{projects.length}</span>)}
        </dl>
      </div>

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
        <nav className="ground pd-next" aria-label={L.nextProject[lang]}>
          <Link to={`/projects/${next.slug}`} className="pd-next__link">
            <span className="pd-next__text">
              <span>{L.nextProject[lang]}</span>
              <span className="pd-title">{next.title[lang]}</span>
              <span className="pd-sub">{next.subtitle[lang]}</span>
            </span>
            <RoomView key={next.slug} room={projects.indexOf(next)} project={next} className="pd-next__room" />
          </Link>
        </nav>
      )}
    </article>
  )
}
