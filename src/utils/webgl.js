// WebGL 사용 가능 여부 (불가하면 3D 대신 평면 화면을 보여줌)
export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()   // 확인용 컨텍스트는 바로 반납
    return !!gl
  } catch {
    return false
  }
}
