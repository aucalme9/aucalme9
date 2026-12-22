// 획 모양으로 오려 낸 영상 — 상세 첫 화면과 '다음 프로젝트'
//  mapping.media(짧은 영상)가 있으면 영상을, 없으면 글자색으로 꽉 찬 획을 보여줌
import { useEffect, useRef } from 'react'
import { roomBox, roomPath } from '../plan'
import { asset } from '../utils/asset'
import { reduced } from '../utils/motion'

export default function RoomShape({ room, project, className = '' }) {
  const ref = useRef(null)
  const { x, y, w, h } = roomBox(room)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><path fill-rule='evenodd' d='${roomPath(room, [-x, -y])}'/></svg>`
  const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / 100% 100% no-repeat`

  useEffect(() => {
    const v = ref.current
    if (!v || reduced) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  return (
    <div
      className={`room ${className}`}
      style={{ '--rw': w, '--rh': h, mask, WebkitMask: mask, viewTransitionName: `room-${project.slug}` }}
      aria-hidden="true"
    >
      {project.mapping?.media && (
        <video ref={ref} src={asset(project.mapping.media)} poster={asset(project.cover)} muted loop playsInline preload="metadata" />
      )}
    </div>
  )
}
