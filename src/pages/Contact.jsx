import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { asset } from '../utils/asset'
import './Pages.css'
import './Contact.css'

// 연락 — 안내 한 줄 + 큰 메일 주소(복사 버튼) + PDF 문서 + 다른 채널
//  [내용수정] strings.js → contact.* / PDF 파일은 public/assets/docs/
export default function Contact() {
  const { lang } = useLanguage()
  const c = strings.contact
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* 복사할 수 없는 환경 */ }
  }

  return (
    <section className="pg-section pg-section--top ct">
      <div className="container">
        <header className="pg-head pg-head--page">
          <h1 className="pg-head__title pg-head__title--xl display">{c.title[lang]}</h1>
          <p className="pg-head__note muted">{c.body[lang]}</p>
        </header>

        <div className="ct-mail">
          <a className="ct-mail__addr display" href={`mailto:${c.email}`}>{c.email}</a>
          <button type="button" className="pill" onClick={copy} aria-live="polite">
            {copied ? c.copied[lang] : c.copy[lang]}
          </button>
        </div>

        <div className="ct-grid">
          <section>
            <h2 className="ct-h">{c.docsLabel[lang]}</h2>
            <ul className="ct-docs">
              {c.docs.map((d) => (
                <li key={d.href}>
                  <a className="ct-doc" href={asset(d.href)} target="_blank" rel="noopener noreferrer">
                    <span className="ct-doc__name display">{d.label}</span>
                    <span className="ct-doc__desc muted">{d.desc[lang]}</span>
                    <span className="ct-doc__icon" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="16" height="16"><path d="M8 2.5v9M4 8l4 4 4-4M3 14h10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="ct-h">{c.linksLabel[lang]}</h2>
            <ul className="ct-links">
              {c.links.map((l) => (
                <li key={l.href}>
                  <a className="ct-link" href={l.href} target="_blank" rel="noopener noreferrer">
                    <span className="ct-link__name">{l.label}</span>
                    <span className="muted">{l.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  )
}
