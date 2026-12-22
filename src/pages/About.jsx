import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import './About.css'

// 소개 — 큰 자기소개 → 배경 · 방식 · 할 수 있는 것 (벽 | 글) → 작업 흐름 (계단 단면)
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

export default function About() {
  const { lang } = useLanguage()
  const t = strings.about
  const learning = strings.evolution.exploring
  const skills = [
    ...t.skillGroups.map((g) => ({ k: g.label, items: g.items })),
    ...(learning.length ? [{ k: t.currentlyLearningLabel, items: learning }] : []),
  ]
  const row = (k, children, cls = '') => (
    <section className="axis">
      <h2 className="axis__k">{k[lang]}</h2>
      <div className={`axis__v ${cls}`}>{children}</div>
    </section>
  )

  return (
    <div className="ab">
      <header className="ab-open">
        <h1 className="ab-title">{t.title[lang]}</h1>
        <p className="ab-role">{strings.hero.role[lang]}</p>
      </header>

      {row(t.profileLabel, <>
        <p className="ab-statement"><RichText text={t.body[lang]} /></p>
        <ul className="ab-links">
          {strings.contact.links.map((l) => (
            <li key={l.href}><a className="link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} {l.handle}</a></li>
          ))}
        </ul>
      </>)}
      {row(t.backgroundLabel, <p><RichText text={t.background[lang]} /></p>)}
      {row(t.approachLabel, <p><RichText text={t.approach[lang]} /></p>)}
      {row(t.skillsLabel, skills.map((g) => (
        <div key={g.k.en} className="ab-skill">
          <h3>{g.k[lang]}</h3>
          <p>{g.items.join(', ')}</p>
        </div>
      )))}

      <section className="ab-work">
        <h2 className="ab-work__title">{t.workflowLabel[lang]}</h2>
        <ol className="ab-stair" style={{ '--n': t.workflow.length }}>
          {t.workflow.map((w, i) => (
            <li key={w.step} style={{ '--i': i }}>
              <h3>{w.step}</h3>
              <p>{w.desc[lang]}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
