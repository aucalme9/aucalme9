// 작업 흐름도(projects.js 의 flow)를 벽에 띄울 그림으로 — 영상 파일이 없는 작업의 화면
export function drawFlow(canvas, flow, aspect, fg = '#fff', bg = '#000') {
  canvas.width = 2048
  canvas.height = Math.round(2048 / aspect)
  const c = canvas.getContext('2d')
  const W = canvas.width
  const H = canvas.height
  const cols = Math.max(...flow.nodes.map((n) => n.col)) + 1
  const rows = Math.max(...flow.nodes.map((n) => n.row)) + 1
  const bw = (W / cols) * 0.76
  const bh = Math.min(120, (H / rows) * 0.42)
  const at = Object.fromEntries(flow.nodes.map((n) => [n.id, [(W / cols) * (n.col + 0.5), (H * (n.row + 0.8)) / (rows + 0.6)]]))
  c.fillStyle = bg
  c.fillRect(0, 0, W, H)
  c.strokeStyle = fg
  c.lineWidth = 4
  flow.edges.forEach(([a, b]) => {
    const [x1, y1] = at[a]
    const [x2, y2] = at[b]
    if (x2 <= x1) return
    const m = (x1 + x2) / 2
    c.beginPath(); c.moveTo(x1 + bw / 2, y1); c.lineTo(m, y1); c.lineTo(m, y2); c.lineTo(x2 - bw / 2, y2); c.stroke()
  })
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  flow.nodes.forEach((n) => {
    const [x, y] = at[n.id]
    const solid = n.type === 'output'
    c.fillStyle = solid ? fg : bg
    c.fillRect(x - bw / 2, y - bh / 2, bw, bh)
    c.strokeRect(x - bw / 2, y - bh / 2, bw, bh)
    c.fillStyle = solid ? bg : fg
    c.font = '38px Orbit, sans-serif'
    c.fillText(n.label, x, y + 2, bw - 24)
  })
}
