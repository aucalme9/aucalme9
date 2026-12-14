// 숫자 → 두 자리 문자열 (1 → '01'). 번호표(P.01, FIG, CLIP 01 …)에 공통으로 사용
export const pad2 = (n) => String(n).padStart(2, '0')
