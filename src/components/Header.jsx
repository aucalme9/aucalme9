import { NavLink } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { useTheme } from '../theme/ThemeContext'
import './Header.css'

// [메뉴 추가/삭제] 이 배열 (to = 경로) / 메뉴 이름은 strings.js → nav.*
const NAV = [
  { to: '/', key: 'home' },
  { to: '/projects', key: 'projects' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
]

const Sun = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" fill="currentColor" />
    <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </g>
  </svg>
)
const Moon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" fill="currentColor" />
  </svg>
)

// 떠 있는 유리 알약 모양 상단바 — 모바일에서는 화면 아래쪽(엄지가 닿는 곳)으로 내려감
//  [레이아웃조정] src/components/Header.css
export default function Header() {
  const { lang, toggleLang } = useLanguage()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="hd">
      <NavLink to="/" className="hd__name" aria-label={strings.profile.name}>
        <span className="hd__mark" aria-hidden="true" />
        <span className="hd__name-text">{strings.profile.short[lang]}</span>
      </NavLink>

      <nav className="hd__nav" aria-label="Main">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className="hd__link">
            {strings.nav[item.key][lang]}
          </NavLink>
        ))}
      </nav>

      <div className="hd__tools">
        <button
          type="button"
          className="hd__tool"
          onClick={toggleLang}
          aria-label={strings.lang.label[lang]}
          lang={lang === 'ko' ? 'en' : 'ko'}
        >
          {lang === 'ko' ? 'EN' : '한'}
        </button>
        <button
          type="button"
          className="hd__tool"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? strings.theme.toLight[lang] : strings.theme.toDark[lang]}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </button>
      </div>
    </header>
  )
}
