// 화면 가까이(기본: 아래로 한 화면 거리) 올 때까지는 placeholder 만 그리고, 그다음에 children 을 그림.
//  무거운 블럭(three.js 맵핑 뷰어 등)이 스크롤해서 다가올 때만 내려받고 실행되게 함.
import { useEffect, useRef, useState } from 'react'

export default function WhenNear({ placeholder, children, margin = '100% 0px' }) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); io.disconnect() }
    }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [margin])

  return near ? children : <div ref={ref}>{placeholder}</div>
}
