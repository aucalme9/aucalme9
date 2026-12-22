import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { asset } from '../utils/asset'
import './Contact.css'

// 연락 — 화면 폭을 채운 메일 주소(복사 버튼) + PDF 문서 + 다른 채널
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
  const list = (label, items) => (
    <section className="axis">
      <h2 className="axis__k">{label[lang]}</h2>
      <ul className="axis__v ct-list">
        {items.map((x) => (
          <li key={x.href}>
            <a className="ct-item" href={asset(x.href)} target="_blank" rel="noopener noreferrer">
              <span className="display link">{x.label}</span><span>{x.note}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <div className="ct">
      <header className="ct-open">
        <h1 className="visually-hidden">{c.title[lang]}</h1>
        <p className="ct-body">{c.body[lang]}</p>
        <a className="ct-mail display" href={`mailto:${c.email}`}>{c.email}</a>
        <button type="button" className="ct-copy link" onClick={copy} aria-live="polite">{copied ? c.copied[lang] : c.copy[lang]}</button>
      </header>
      <div>
        {list(c.docsLabel, c.docs.map((d) => ({ ...d, note: d.desc[lang] })))}
        {list(c.linksLabel, c.links.map((l) => ({ ...l, note: l.handle })))}
      </div>
    </div>
  )
}
