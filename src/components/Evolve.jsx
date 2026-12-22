// 작업 흐름 8단계 — 같은 방의 도면이 단계마다 한 겹씩 쌓여 완성됨 (strings.js → about.workflow 순서와 짝)
import { projects } from '../data/projects'
import { asset } from '../utils/asset'
import { Person } from './Section'

const L = (p) => <line key={p.join()} x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} />
// 앞면 160×90, 뒷벽 (45,18)–(115,64)
const LAYERS = [
  // 1 Idea — 점 하나
  <circle key="0" className="ev-dot" cx="80" cy="52" r="2.4" />,
  // 2 Research — 현장 치수
  <g key="1" className="ev-thin">{[[4, 86, 156, 86], [4, 82, 4, 90], [156, 82, 156, 90], [2, 88, 6, 84], [154, 88, 158, 84], [80, 52, 80, 86]].map(L)}</g>,
  // 3 Design — 방의 윤곽
  <g key="2" className="ev-line"><rect x="4" y="4" width="152" height="74" /></g>,
  // 4 3D — 깊이
  <g key="3" className="ev-line"><rect x="45" y="18" width="70" height="42" />{[[4, 4, 45, 18], [156, 4, 115, 18], [4, 78, 45, 60], [156, 78, 115, 60]].map(L)}</g>,
  // 5 Real-time — 신호
  <polyline key="4" className="ev-red" points="20,78 20,60 45,60 45,39 80,39 80,18" />,
  // 6 Test — 사람
  <g key="5" className="ev-man"><Person x={60} y={72} s={17} /><Person x={104} y={67} s={13} /></g>,
  // 7 Iteration — 옮겨 그린 화면
  <g key="6" className="ev-red ev-dash"><rect x="54" y="23" width="70" height="42" /></g>,
]

export default function Evolve({ step }) {
  return (
    <svg className="ev" viewBox="0 0 160 92" aria-hidden="true">
      {step === 7 && <image href={asset(projects[2].cover)} x="45" y="18" width="70" height="42" preserveAspectRatio="xMidYMid slice" />}
      {LAYERS.slice(0, step + 1).filter((_, i) => step < 7 || (i !== 0 && i !== 6 && i !== 1))}
    </svg>
  )
}
