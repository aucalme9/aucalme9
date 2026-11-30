// 상세 페이지 영상 칸 — 유튜브 또는 직접 올린 영상 파일(mp4/webm)을 재생.
//  [미디어첨부] 값은 이 파일이 아니라 src/data/projects.js 의 video 에 입력:
//     video: { youtubeId: '11자리ID' }                    → 유튜브 임베드 (원본 고화질 감상용)
//     video: { src: '/assets/.../파일.mp4', poster: '...' } → 사이트에 올린 영상 파일 직접 재생
//     둘 다 넣으면 유튜브가 우선입니다.
//  [레이아웃조정] 플레이어 비율(16:9)·테두리는 src/components/ProjectVideo.css → .project-video
import { asset } from '../utils/asset'
import './ProjectVideo.css'

export default function ProjectVideo({ youtubeId, src, poster }) {
  if (youtubeId) {
    return (
      <div className="project-video">
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}`} /* projects.js 의 youtubeId 가 여기 들어감 */
          title="Project video"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  if (src) {
    return (
      <div className="project-video">
        {/* preload="metadata": 재생을 누르기 전에는 영상 전체를 받지 않음 */}
        <video src={asset(src)} poster={asset(poster)} controls playsInline preload="metadata" />
      </div>
    )
  }

  // 둘 다 비어 있으면 안내 박스. [내용수정] 영상 미첨부 시 보이는 안내 문구
  return <div className="project-video project-video--empty sys-label">NO_SIGNAL — VIDEO LINK PENDING</div>
}
