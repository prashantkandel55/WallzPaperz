export type CanvasPreviewDraw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void

function basename(p: string): string {
  const s = p.replace(/\\/g, '/')
  const i = s.lastIndexOf('/')
  return i >= 0 ? s.slice(i + 1) : s
}

export function resolveCanvasPreview(sourcePath: string): CanvasPreviewDraw | null {
  const b = basename(sourcePath).toLowerCase()
  const map: Record<string, CanvasPreviewDraw> = {
    'aurora.html': drawAurora,
    'matrix.html': drawMatrix,
    'synthwave.html': drawSynthwave,
    'ocean.html': drawOcean,
    'starfield.html': drawStarfield,
    'cyberpunk-rain.html': drawCyberpunkRain,
    'lava-lamp.html': drawMetaballs,
    'sakura.html': drawSakura,
    'neon-galaxy.html': drawGalaxy,
    'thunderstorm.html': drawThunderstorm
  }
  return map[b] ?? null
}

export const drawAurora: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = '#04040e'
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 60; i++) {
    const sx = (Math.sin(t * 0.4 + i * 1.7) * 0.5 + 0.5) * w
    const sy = (Math.cos(t * 0.35 + i * 2.1) * 0.5 + 0.5) * h * 0.45
    ctx.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.06})`
    ctx.beginPath()
    ctx.arc(sx, sy, 0.8, 0, Math.PI * 2)
    ctx.fill()
  }
  for (let band = 0; band < 4; band++) {
    const y = h * (0.35 + band * 0.12) + Math.sin(t + band) * 12
    const grd = ctx.createLinearGradient(0, y - 40, w, y + 40)
    grd.addColorStop(0, `hsla(${200 + band * 30 + Math.sin(t) * 20},80%,45%,0.15)`)
    grd.addColorStop(0.5, `hsla(${280 + band * 20},70%,50%,0.22)`)
    grd.addColorStop(1, `hsla(${160 + band * 25},60%,40%,0.12)`)
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.ellipse(w * 0.5, y, w * 0.55, 36 + band * 10, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}

const matrixChars = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789'
export const drawMatrix: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = 'rgba(0,0,0,0.45)'
  ctx.fillRect(0, 0, w, h)
  ctx.font = '9px JetBrains Mono, monospace'
  const cols = Math.max(4, Math.floor(w / 10))
  for (let i = 0; i < cols; i++) {
    const colT = t * 6 + i * 0.37
    const head = (colT * 28) % (h + 40)
    for (let row = 0; row < 10; row++) {
      const y = head - row * 11
      if (y < 0 || y > h) continue
      const ch = matrixChars[Math.floor((i * 31 + row * 17 + t * 20) % matrixChars.length)]
      ctx.fillStyle = row === 0 && (i + Math.floor(t * 10)) % 11 === 0 ? '#ffffff' : '#00ff41'
      ctx.fillText(ch, i * 10 + 1, y)
    }
  }
}

export const drawSynthwave: CanvasPreviewDraw = (ctx, w, h, t) => {
  const horizon = h * 0.42
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#2e1064')
  sky.addColorStop(1, '#f472b6')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, horizon)
  ctx.fillStyle = '#fbbf24'
  ctx.beginPath()
  ctx.arc(w * 0.5, horizon - 18 + Math.sin(t * 0.8) * 4, Math.min(w, h) * 0.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#0c0418'
  ctx.fillRect(0, horizon, w, h - horizon)
  ctx.strokeStyle = 'rgba(236,72,153,0.85)'
  ctx.lineWidth = 1
  const vanX = w * 0.5
  const vanY = horizon
  for (let i = -14; i <= 14; i++) {
    const spread = (i / 14) * w * 0.95
    ctx.beginPath()
    ctx.moveTo(vanX + spread * 0.04, vanY)
    ctx.lineTo(vanX + spread, h)
    ctx.stroke()
  }
  for (let r = 0; r < 10; r++) {
    const p = r / 10
    const yy = vanY + (h - vanY) * (0.05 + p * 0.95)
    const sc = 0.1 + p * 0.9
    ctx.beginPath()
    ctx.moveTo(vanX - w * sc, yy)
    ctx.lineTo(vanX + w * sc, yy)
    ctx.globalAlpha = 0.2 + p * 0.5
    ctx.stroke()
    ctx.globalAlpha = 1
  }
}

export const drawOcean: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = '#001018'
  ctx.fillRect(0, 0, w, h)
  const g = ctx.createLinearGradient(0, h * 0.35, 0, h)
  g.addColorStop(0, 'rgba(6,182,212,0.2)')
  g.addColorStop(1, '#020617')
  ctx.fillStyle = g
  ctx.fillRect(0, h * 0.3, w, h * 0.7)
  const n = 48
  for (let i = 0; i < n; i++) {
    const x = ((i * 9973) % w) + Math.sin(t * 0.5 + i) * 6
    const y = ((i * 7919) % (h * 0.5)) + h * 0.2 + Math.sin(t + i * 0.2) * 10
    ctx.fillStyle = `rgba(125,211,252,${0.2 + (i % 4) * 0.08})`
    ctx.beginPath()
    ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2)
    ctx.fill()
  }
}

export const drawStarfield: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  const cx = w * 0.5
  const cy = h * 0.5
  const n = 100
  for (let i = 0; i < n; i++) {
    const seed = i * 1.618
    const z = 20 + (((t * 35 + seed * 50) % 1) * Math.min(w, h) * 0.85)
    const ang = seed * 6.283
    const k = z / Math.min(w, h)
    const x = cx + Math.cos(ang) * z * 0.04
    const y = cy + Math.sin(ang) * z * 0.04
    if (x < 0 || x >= w || y < 0 || y >= h) continue
    const a = 0.15 + (1 - k) * 0.85
    ctx.fillStyle = `rgba(200,220,255,${a})`
    ctx.fillRect(x, y, 1 + k, 1 + k)
  }
}

export const drawCyberpunkRain: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = 'rgba(2,6,23,0.25)'
  ctx.fillRect(0, 0, w, h)
  const g = ctx.createRadialGradient(w * 0.5, h, 0, w * 0.5, h, h)
  g.addColorStop(0, '#1e1b4b')
  g.addColorStop(1, '#020617')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(56,189,248,0.45)'
  const drops = 40
  for (let i = 0; i < drops; i++) {
    const x = ((i * 173 + t * 80) % w)
    const y = ((i * 291 + t * 120) % h)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 2, y + 16)
    ctx.stroke()
  }
}

export const drawMetaballs: CanvasPreviewDraw = (ctx, w, h, t) => {
  const img = ctx.createImageData(w, h)
  const data = img.data
  const blobs = [
    { x: 0.35 + Math.sin(t) * 0.08, y: 0.45 + Math.cos(t * 1.1) * 0.06, r: 0.12 },
    { x: 0.58 + Math.cos(t * 0.9) * 0.07, y: 0.52 + Math.sin(t) * 0.08, r: 0.1 },
    { x: 0.48 + Math.sin(t * 1.3) * 0.1, y: 0.62 + Math.cos(t * 0.8) * 0.05, r: 0.11 }
  ]
  const step = 3
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      let m = 0
      for (const b of blobs) {
        const bx = b.x * w
        const by = b.y * h
        const dx = x - bx
        const dy = y - by
        const r = b.r * Math.min(w, h)
        m += (r * r) / (dx * dx + dy * dy + 1)
      }
      const edge = m > 1 ? 1 : 0
      const shade = Math.min(1, m * 0.4)
      for (let dy = 0; dy < step && y + dy < h; dy++) {
        for (let dx = 0; dx < step && x + dx < w; dx++) {
          const i = ((y + dy) * w + (x + dx)) * 4
          data[i] = 20 + 200 * shade * edge
          data[i + 1] = 30 + 80 * shade
          data[i + 2] = 40 + 40 * shade
          data[i + 3] = 255
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0)
}

export const drawSakura: CanvasPreviewDraw = (ctx, w, h, t) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#4c1d95')
  sky.addColorStop(1, '#1e1b4b')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 28; i++) {
    const x = ((i * 137 + t * 20) % (w + 40)) - 20
    const y = ((i * 89 + t * 35) % (h + 30)) - 15
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(t * 0.5 + i)
    ctx.fillStyle = 'rgba(251,207,232,0.85)'
    ctx.beginPath()
    ctx.ellipse(0, 0, 4, 2.2, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

export const drawGalaxy: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = '#030712'
  ctx.fillRect(0, 0, w, h)
  const cx = w * 0.5
  const cy = h * 0.48
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(w, h) * 0.55)
  g.addColorStop(0, 'rgba(255,255,255,0.5)')
  g.addColorStop(0.15, 'rgba(129,140,248,0.35)')
  g.addColorStop(1, 'rgba(2,6,23,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const n = 180
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + t * 0.15
    const r = (i / n) * Math.min(w, h) * 0.42
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r * 0.35
    ctx.fillStyle = `rgba(255,255,255,${0.15 + (i % 7) * 0.05})`
    ctx.fillRect(x, y, 1.2, 1.2)
  }
}

export const drawThunderstorm: CanvasPreviewDraw = (ctx, w, h, t) => {
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(0, 0, w, h)
  if (Math.sin(t * 3) > 0.92) {
    ctx.fillStyle = 'rgba(226,232,240,0.25)'
    ctx.fillRect(0, 0, w, h)
  }
  ctx.strokeStyle = 'rgba(148,163,184,0.35)'
  for (let i = 0; i < 36; i++) {
    const x = ((i * 47 + t * 60) % w)
    const y = ((i * 83 + t * 100) % h)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 1.5, y + 18)
    ctx.stroke()
  }
}
