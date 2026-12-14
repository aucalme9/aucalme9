// '동작 줄이기' 설정 여부 — 켜져 있으면 자동 재생 · 글자 움직임 · 페이지 전환 효과를 끔
export const reduced =
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
