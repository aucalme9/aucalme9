// CAD 의 십자선 커서 — 화면을 가로지르는 두 선이 마우스를 따라다니고, 누를 수 있는 곳에서는 표식이 붙음.
//  마우스를 쓰는 기기에서만 보이고, 원래 커서도 그대로 둠. data-snap="이름" 이 있으면 이름표를 같이 표시
import { useEffect, useRef } from 'react'
import './Crosshair.css'

export default function Crosshair() {
  const ref = useRef(null)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ref.current
    const [v, h, tag] = el.children
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const media = e.target.closest?.('video, iframe')
      const hit = e.target.closest?.('a, button, [data-snap]')
      el.classList.toggle('is-on', !media)
      el.classList.toggle('is-snap', !!hit)
      v.style.transform = `translateX(${e.clientX}px)`
      h.style.transform = `translateY(${e.clientY}px)`
      tag.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      tag.textContent = e.target.closest?.('[data-snap]')?.dataset.snap || ''
    }
    const out = () => el.classList.remove('is-on')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out) }
  }, [])
  return <div className="xh" ref={ref} aria-hidden="true"><i className="xh__v" /><i className="xh__h" /><b className="xh__tag" /></div>
}
