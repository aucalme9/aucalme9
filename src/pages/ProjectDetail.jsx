import { lazy, Suspense } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { getProjectBySlug } from '../data/projects'
import ProjectVideo from '../components/ProjectVideo'
import ProcessGraph from '../components/ProcessGraph'
import WhenNear from '../components/WhenNear'
import { asset } from '../utils/asset'
import './ProjectDetail.css'

// 맵핑 예시 3D 뷰어 — three.js 가 무거워서 가까이 스크롤했을 때만 따로 불러옴
const MappingStage = lazy(() => import('../components/MappingStage'))

// 프로젝트 상세
//  1) 제목 · 분류 · 부제
//  2) 영상 (본문 전체 폭, 둥근 화면) — 영상이 없으면 대표 이미지
//  3) 핵심 내용 한 단락 + 역할 · 결과물 · 도구
//  4) 설치한다면 — 맵핑 예시 3D 뷰어 (projects.js 의 mapping 이 있을 때만)
//  5) 작업 노트 — 읽기 좋은 폭의 글 + 엇갈린 스틸컷 3장
//  6) 작업 흐름 — 노드 그래프 / 다음 프로젝트
//  [내용수정] src/data/projects.js / 제목들은 strings.js → project.* , projectSections.*
//  [레이아웃조정] src/pages/ProjectDetail.css (.pd-*)

const has = (v) => !!(v && (v.ko || v.en))   // {ko, en} 이 채워져 있는지 (빈 값이면 숨김)

const Back = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function ProjectDetail() {
  const { slug } = useParams()
  const { lang } = useLanguage()
  const project = getProjectBySlug(slug)
  if (!project) return <Navigate to="/projects" replace />

  const f = project.fields || {}
  const L = strings.project
  const S = strings.projectSections
  const next = project.nextProject ? getProjectBySlug(project.nextProject) : null
  const stills = (project.gallery || []).slice(0, 3)   // 앞에서 3장 (순서는 projects.js 의 gallery)

  const facts = [
    has(project.role) && { k: L.role, v: project.role[lang] },
    has(f.result) && { k: L.result, v: f.result[lang] },
  ].filter(Boolean)
  const textA = [has(f.statement) && { k: L.statement, v: f.statement }, has(f.concept) && { k: L.concept, v: f.concept }].filter(Boolean)
  const textB = [has(f.process) && { k: L.process, v: f.process }].filter(Boolean)

  const para = (x) => (
    <div key={x.k.en} className="pd-para">
      <h3 className="pd-para__k">{x.k[lang]}</h3>
      <p>{x.v[lang]}</p>
    </div>
  )
  const still = (i) => stills[i] && (
    <figure className={`pd-still pd-still--${i + 1}`}>
      <img src={asset(stills[i])} alt={`${project.title[lang]} — ${i + 1}`} loading="lazy" decoding="async" />
    </figure>
  )
  const mapLoading = <div className="pd-loading muted">{L.mappingLoading[lang]}</div>

  return (
    <article className="pd">
      <div className="container">
        <header className="pd-head">
          <Link to="/projects" className="pill pd-back"><Back />{L.back[lang]}</Link>
          <div className="chips">
            <span className="chip">{project.categoryLabel[lang]}</span>
            {project.year && <span className="chip">{project.year}</span>}
          </div>
          <h1 className="pd-title display">{project.title[lang]}</h1>
          <p className="pd-sub">{project.subtitle[lang]}</p>
        </header>

        <figure className="pd-media" style={{ viewTransitionName: `media-${project.slug}` }}>
          {project.video
            ? <ProjectVideo key={project.slug} {...project.video} />
            : <img className="pd-cover" src={asset(project.cover)} alt={project.title[lang]} />}
        </figure>

        <section className="pd-intro">
          {has(f.overview) && <p className="pd-lead">{f.overview[lang]}</p>}
          <dl className="pd-facts">
            {facts.map((x) => (
              <div key={x.k.en}>
                <dt>{x.k[lang]}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
            <div>
              <dt>{L.tools[lang]}</dt>
              <dd className="chips">{project.tools.map((t) => <span key={t} className="chip">{t}</span>)}</dd>
            </div>
          </dl>
        </section>

        {project.mapping && (
          <section className="pd-s" aria-labelledby="pd-map">
            <h2 id="pd-map" className="pd-s__title">{S.mapping[lang]}</h2>
            <WhenNear key={project.slug} placeholder={mapLoading}>
              <Suspense fallback={mapLoading}>
                <MappingStage project={project} lang={lang} />
              </Suspense>
            </WhenNear>
          </section>
        )}

        <section className="pd-s" aria-labelledby="pd-notes">
          <h2 id="pd-notes" className="pd-s__title">{S.notes[lang]}</h2>
          <div className="pd-notes">
            {(stills[0] || textA.length > 0) && (
              <div className="pd-pair">
                <div className="pd-pair__text">{textA.map(para)}</div>
                {still(0)}
              </div>
            )}
            {still(1)}
            {f.keyWork?.length > 0 && (
              <div className="pd-para pd-key">
                <h3 className="pd-para__k">{L.keyWork[lang]}</h3>
                <ul className="pd-key__list">
                  {f.keyWork.map((it, i) => <li key={i}>{it[lang]}</li>)}
                </ul>
              </div>
            )}
            {(stills[2] || textB.length > 0) && (
              <div className="pd-pair pd-pair--rev">
                {still(2)}
                <div className="pd-pair__text">{textB.map(para)}</div>
              </div>
            )}
          </div>
        </section>

        {project.flow && (
          <section className="pd-s" aria-labelledby="pd-flow">
            <div className="pd-s__row">
              <h2 id="pd-flow" className="pd-s__title">{S.process[lang]}</h2>
              <p className="muted pd-s__note">{L.flow[lang]}</p>
            </div>
            <ProcessGraph key={project.slug} flow={project.flow} lang={lang} />
          </section>
        )}

        {next && (
          <nav className="pd-next" aria-label={L.nextProject[lang]}>
            <Link to={`/projects/${next.slug}`} className="pd-next__card">
              <img src={asset(next.cover)} alt="" loading="lazy" decoding="async" style={{ viewTransitionName: `media-${next.slug}` }} />
              <span className="pd-next__k">{L.nextProject[lang]}</span>
              <span className="pd-next__title display">{next.title[lang]}</span>
              <span className="pd-next__sub">{next.subtitle[lang]}</span>
            </Link>
          </nav>
        )}
      </div>
    </article>
  )
}
