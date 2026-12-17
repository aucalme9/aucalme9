import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { asset } from '../utils/asset'
import './Pages.css'
import './About.css'

// 소개 — 큰 자기소개 문장 → 배경 · 방식 → 할 수 있는 것 → 지금 배우는 것 → 작업 흐름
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

  return (
    <div className="ab">
      <section className="pg-section pg-section--top">
        <div className="container">
          <header className="pg-head pg-head--page">
            <h1 className="pg-head__title pg-head__title--xl display">{t.title[lang]}</h1>
            <p className="pg-head__note muted">{strings.hero.role[lang]}</p>
          </header>

          <div className="ab-intro">
          <div>
          <p className="ab-statement"><RichText text={t.body[lang]} /></p>
          <ul className="ab-links">
            {strings.contact.links.map((l) => (
              <li key={l.href}>
                <a className="pill" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <span className="muted">{l.handle}</span>
                </a>
              </li>
            ))}
          </ul>
          </div>
          {/* [사진교체] public/assets/about/profile.webp (배경 지운 사진) */}
          <figure className="ab-photo">
            <img src={asset('/assets/about/profile.webp')} alt={strings.profile.name} loading="lazy" decoding="async" />
          </figure>
          </div>

          <div className="ab-two">
            <section>
              <h2 className="ab-h">{t.backgroundLabel[lang]}</h2>
              <p className="ab-text"><RichText text={t.background[lang]} /></p>
            </section>
            <section>
              <h2 className="ab-h">{t.approachLabel[lang]}</h2>
              <p className="ab-text"><RichText text={t.approach[lang]} /></p>
            </section>
          </div>

          <section className="ab-block">
            <h2 className="ab-h">{t.skillsLabel[lang]}</h2>
            <div className="ab-skills">
              {t.skillGroups.map((g) => (
                <div key={g.label.en} className="ab-skills__group">
                  <h3 className="ab-skills__k">{g.label[lang]}</h3>
                  <ul className="chips">
                    {g.items.map((item) => <li key={item} className="chip">{item}</li>)}
                  </ul>
                </div>
              ))}
              {learning.length > 0 && (
                <div className="ab-skills__group ab-skills__group--now">
                  <h3 className="ab-skills__k">{t.currentlyLearningLabel[lang]}</h3>
                  <ul className="chips">
                    {learning.map((x) => <li key={x} className="chip">{x}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </section>

          <section className="ab-block">
            <h2 className="ab-h">{t.workflowLabel[lang]}</h2>
            <ol className="ab-flow">
              {t.workflow.map((w) => (
                <li key={w.step} className="ab-flow__step">
                  <h3 className="ab-flow__name">{w.step}</h3>
                  <p className="ab-flow__desc">{w.desc[lang]}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </section>
    </div>
  )
}
