import { Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import './Footer.css'

// 모든 페이지 하단 — 연락 한 줄 + 링크 + 저작권 (연도 자동)
export default function Footer() {
  const { lang } = useLanguage()
  const c = strings.contact
  const onContact = useLocation().pathname === '/contact'   // 연락 페이지에는 큰 메일이 이미 있음
  return (
    <footer className="ft">
      <div className="container ft__inner">
        {!onContact && <a className="ft__mail display" href={`mailto:${c.email}`}>{c.email}</a>}
        <ul className="ft__links">
          {c.links.map((l) => (
            <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>
          ))}
          <li><Link to="/contact">{strings.nav.contact[lang]}</Link></li>
        </ul>
        <p className="ft__fine muted">© {new Date().getFullYear()} {strings.profile.name}</p>
      </div>
    </footer>
  )
}
