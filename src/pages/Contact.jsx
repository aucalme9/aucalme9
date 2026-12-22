import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { strings } from '../i18n/strings'
import { asset } from '../utils/asset'
import Dim from '../components/Dim'
import Section from '../components/Section'
import './Contact.css'

// 연락 — 땅 위에 멀리 선 건물 + 땅에 적힌, 화면 폭을 채운 메일 주소(복사 버튼) + PDF 문서 + 다른 채널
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
    <section>
      <h2>{label[lang]}</h2>
      <ul>
        {items.map((x) => (
          <li key={x.href}>
            <a className="ct-item" href={asset(x.href)} target="_blank" rel="noopener noreferrer"><span>{x.label}</span><span>{x.note}</span></a>
          </li>
        ))}
      </ul>
    </section>
  )

  return (
    <div className="ct">
      <h1 className="visually-hidden">{c.title[lang]}</h1>
      <div className="ct-sky">
        <Section detail className="ct-sec ct-sec--row" />
        <Section detail layout="column" className="ct-sec ct-sec--column" />
      </div>
      <div className="ground ct-ground">
        <div className="ct-head">
          <p className="ct-body">{c.body[lang]}</p>
          <button type="button" className="link" onClick={copy} aria-live="polite">{copied ? c.copied[lang] : c.copy[lang]}</button>
        </div>
        <Dim className="ct-dim"><a className="ct-mail" href={`mailto:${c.email}`}>{c.email}</a></Dim>
        <div className="ct-lists">
          {list(c.docsLabel, c.docs.map((d) => ({ ...d, note: d.desc[lang] })))}
          {list(c.linksLabel, c.links.map((l) => ({ ...l, note: l.handle })))}
        </div>
      </div>
    </div>
  )
}
