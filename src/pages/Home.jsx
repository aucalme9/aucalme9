import { useEffect, useState } from 'react'
import SectionWalk from '../components/section/SectionWalk'
import WorkIndex from '../components/WorkIndex'
import { hasWebGL } from '../utils/webgl'
import { reduced } from '../utils/motion'
import { strings } from '../i18n/strings'
import { useLanguage } from '../i18n/LanguageContext'

// 홈 — 단면도 속을 지나가는 3D. 3D 를 쓸 수 없거나 '동작 줄이기' 설정이면 단면도 그림과 목록으로 대신함
export default function Home() {
  const { lang } = useLanguage()
  const [walk, setWalk] = useState(() => !reduced && hasWebGL())
  useEffect(() => {
    document.documentElement.classList.toggle('is-home', walk)
    return () => document.documentElement.classList.remove('is-home')
  }, [walk])

  if (walk) return <SectionWalk onFail={() => setWalk(false)} />
  const h = strings.hero
  return (
    <>
      <div className="still-home">
        <h1 className="still-home__name">{h.name[lang]}</h1>
        <p className="still-home__line">{h.title[lang]}</p>
        <p>{h.role[lang]}</p>
        <p>{h.description[lang]}</p>
      </div>
      <WorkIndex />
    </>
  )
}
