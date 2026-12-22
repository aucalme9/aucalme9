import { useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { projects } from '../data/projects'
import RoomView from '../components/RoomView'
import Evolve from '../components/Evolve'
import './About.css'

// 소개 — 설계자의 방 → 자기소개 → 배경 · 방식 | 할 수 있는 것 (표제란) → 작업 흐름 (한 겹씩 쌓이는 도면)
//  [내용수정] src/i18n/strings.js → about.* / evolution.exploring / contact.links
//  [레이아웃조정] src/pages/About.css (.ab-*)

// '\n' = 줄바꿈, **강조** = 진한 글자
function RichText({ text }) {
  return text.split('\n').map((line, i) => (
    <span key={i} className="ab-line">
      {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
        part.startsWith('**') && part.endsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part,
      )}{' '}
    </span>
  ))
}

const STILLS = projects.flatMap((p) => (p.gallery || []).slice(0, 4))

export default function About() {
  const { lang } = useLanguage()
  const t = strings.about
  const learning = strings.evolution.exploring
  const skills = [
    ...t.skillGroups.map((g) => ({ k: g.label, items: g.items })),
    ...(learning.length ? [{ k: t.currentlyLearningLabel, items: learning }] : []),
  ]
  useEffect(() => {
    document.documentElement.dataset.room = 'desk'
    return () => { delete document.documentElement.dataset.room }
  }, [])

  return (
    <div className="ab">
      <header className="ground ab-open">
        <RoomView room="desk" stills={STILLS} className="ab-open__room" />
        <div className="ab-open__text">
          <h1>{t.title[lang]}</h1>
          <p>{strings.hero.role[lang]}</p>
        </div>
      </header>

      <div className="ab-sheet">
        <div className="ab-main">
          <section>
            <h2 className="visually-hidden">{t.profileLabel[lang]}</h2>
            <p className="ab-statement"><RichText text={t.body[lang]} /></p>
            <ul className="ab-links">
              {strings.contact.links.map((l) => (
                <li key={l.href}><a className="link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} {l.handle}</a></li>
              ))}
            </ul>
          </section>
          <section><h2>{t.backgroundLabel[lang]}</h2><p><RichText text={t.background[lang]} /></p></section>
          <section><h2>{t.approachLabel[lang]}</h2><p><RichText text={t.approach[lang]} /></p></section>
        </div>
        <section className="ab-skills">
          <h2>{t.skillsLabel[lang]}</h2>
          {skills.map((g) => (
            <div key={g.k.en}>
              <h3>{g.k[lang]}</h3>
              <ul>{g.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </section>
      </div>

      <section className="ab-work">
        <h2>{t.workflowLabel[lang]}</h2>
        <ol>
          {t.workflow.map((w, i) => (
            <li key={w.step}>
              <Evolve step={i} />
              <h3>{w.step}</h3>
              <p>{w.desc[lang]}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
