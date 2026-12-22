import { Link, NavLink } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { useTheme } from '../theme/ThemeContext'
import Plan from './Plan'
import './Header.css'

// [메뉴 추가/삭제] 이 배열 (to = 경로) / 메뉴 이름은 strings.js → nav.*  (홈 = 왼쪽 평면도)
const NAV = [
  { to: '/projects', key: 'projects' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
]

// 왼쪽 평면도는 로고이자 '현재 위치' — 지금 보고 있는 작업의 획만 진하게 남음 (html[data-room], Header.css)
export default function Header() {
  const { lang, toggleLang } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="hd">
      <Link to="/" className="hd__plan" aria-label={`${strings.profile.name}, ${strings.nav.home[lang]}`}><Plan /></Link>
      <nav className="hd__nav" aria-label="Main">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} className="hd__link">{strings.nav[item.key][lang]}</NavLink>
        ))}
      </nav>
      <div className="hd__tools">
        <button type="button" className="hd__link" onClick={toggleTheme}>
          {strings.theme[theme === 'dark' ? 'toLight' : 'toDark'][lang]}
        </button>
        <button type="button" className="hd__link" onClick={toggleLang} aria-label={strings.lang.label[lang]} lang={lang === 'ko' ? 'en' : 'ko'}>
          {lang === 'ko' ? 'EN' : '한'}
        </button>
      </div>
    </header>
  )
}
