import { useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import './Footer.css'

// 모든 페이지 하단 — 저작권(연도 자동) + 메일 + 링크
export default function Footer() {
  const { lang } = useLanguage()
  const c = strings.contact
  const onContact = useLocation().pathname === '/contact'   // 연락 페이지에는 큰 메일이 이미 있음
  return (
    <footer className="ft">
      <p>© {new Date().getFullYear()} {strings.profile.name}</p>
      {!onContact && (
        <ul className="ft__links" aria-label={strings.nav.contact[lang]}>
          <li><a className="link" href={`mailto:${c.email}`}>{c.email}</a></li>
          {c.links.map((l) => <li key={l.href}><a className="link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></li>)}
        </ul>
      )}
    </footer>
  )
}
