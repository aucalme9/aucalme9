// 치수선 — 감싼 것의 실제 폭을 재서 도면처럼 적음. 창 크기를 바꾸면 숫자도 바뀜
import { useEffect, useRef, useState } from 'react'
import './Dim.css'

export default function Dim({ children, className = '', as: Tag = 'div', ...rest }) {
  const ref = useRef(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`dim ${className}`} {...rest}>
      <span className="dim__line" aria-hidden="true"><b>{w.toLocaleString('en-US')}</b></span>
      {children}
    </Tag>
  )
}
