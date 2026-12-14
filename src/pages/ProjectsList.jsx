import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { projects } from '../data/projects'
import WorkStack from '../components/WorkStack'
import './Pages.css'

// 작업 — 큰 제목 + 쌓이는 작업 카드. 내용은 src/data/projects.js
export default function ProjectsList() {
  const { lang } = useLanguage()
  return (
    <section className="pg-section pg-section--top">
      <div className="container">
        <header className="pg-head pg-head--page">
          <h1 className="pg-head__title pg-head__title--xl display">{strings.works.title[lang]}</h1>
          <p className="pg-head__note muted">{strings.footer.categories[lang]}</p>
        </header>
        <WorkStack projects={projects} />
      </div>
    </section>
  )
}
