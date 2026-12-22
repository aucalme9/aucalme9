import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import WorkIndex from '../components/WorkIndex'

// 작업 — 평면도 + 목록. 내용은 src/data/projects.js
export default function ProjectsList() {
  const { lang } = useLanguage()
  return (
    <div className="page">
      <h1 className="visually-hidden">{strings.works.title[lang]}</h1>
      <WorkIndex />
      <p className="page__note">{strings.footer.categories[lang]}</p>
    </div>
  )
}
