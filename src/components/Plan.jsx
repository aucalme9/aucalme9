// '이재훈' 평면도 SVG — 로고(작게)와 홈 첫 화면·작업 목록(크게)에 공통
import { LAYOUT, ROOMS, roomPath } from '../plan'

export default function Plan({ layout = 'row', className = '', children }) {
  const { w, h, at } = LAYOUT[layout]
  return (
    <svg className={`plan ${className}`} viewBox={`-0.2 0 ${w + 0.2} ${h}`} aria-hidden="true" focusable="false">
      {children ?? ROOMS.map((r, i) => <path key={i} className="plan__room" fillRule="evenodd" d={roomPath(i, at[r.s])} />)}
    </svg>
  )
}
