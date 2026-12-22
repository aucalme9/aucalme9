import { useEffect, useState } from 'react'
import Walk from '../components/walk/Walk'
import WorkIndex from '../components/WorkIndex'
import { hasWebGL } from '../utils/webgl'
import { reduced } from '../utils/motion'
import { strings } from '../i18n/strings'
import { useLanguage } from '../i18n/LanguageContext'

// 홈 — 이름 속을 걷는 3D(Walk). 3D 를 쓸 수 없거나 '동작 줄이기' 설정이면 평면도와 목록으로 대신함
export default function Home() {
  const { lang } = useLanguage()
  const [walk, setWalk] = useState(() => !reduced && hasWebGL())
  useEffect(() => {
    document.documentElement.classList.toggle('is-home', walk)
    return () => document.documentElement.classList.remove('is-home')
  }, [walk])

  if (walk) return <Walk onFail={() => setWalk(false)} />
  const h = strings.hero
  return (
    <div className="page">
      <h1 className="visually-hidden">{strings.profile.name}</h1>
      <WorkIndex />
      <div className="still-home">
        <p className="display still-home__line">{h.title[lang]}</p>
        <p>{h.role[lang]}</p>
        <p>{h.description[lang]}</p>
      </div>
    </div>
  )
}
