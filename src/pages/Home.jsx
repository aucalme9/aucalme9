import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { projects } from '../data/projects'
import Hero from '../components/Hero'
import WorkStack from '../components/WorkStack'
import './Pages.css'

// 홈 — 이름 속 영상(Hero) + 바로 이어지는 작업 카드
export default function Home() {
  const { lang } = useLanguage()
  return (
    <>
      <Hero />
      <section className="pg-section" aria-labelledby="home-work">
        <div className="container">
          <header className="pg-head">
            <h2 id="home-work" className="pg-head__title display">{strings.works.title[lang]}</h2>
            <p className="pg-head__note muted">{strings.footer.categories[lang]}</p>
          </header>
          <WorkStack projects={projects} headingLevel={3} />
        </div>
      </section>
    </>
  )
}
