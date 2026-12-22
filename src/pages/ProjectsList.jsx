import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import WorkIndex from '../components/WorkIndex'

// 작업 — 단면도 + 목록. 내용은 src/data/projects.js
export default function ProjectsList() {
  const { lang } = useLanguage()
  return (
    <>
      <h1 className="visually-hidden">{strings.works.title[lang]}</h1>
      <WorkIndex />
    </>
  )
}
