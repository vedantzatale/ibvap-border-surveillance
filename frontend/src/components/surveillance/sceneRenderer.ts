import type { SceneKind } from '@/types'
import { hashSeed, mulberry32 } from '@/utils/prng'

interface Palette {
  sky: [string, string]
  ground: string
  accent: string
  mood: 'night-vision' | 'dusk' | 'floodlit' | 'moonlit'
}

const PALETTES: Record<SceneKind, Palette> = {
  fenceline: { sky: ['#2b1608', '#0d0704'], ground: '#1a1108', accent: '#f97316', mood: 'dusk' },
  forest_road: { sky: ['#03130a', '#010402'], ground: '#04140a', accent: '#22c55e', mood: 'night-vision' },
  checkpost: { sky: ['#1a1305', '#0a0702'], ground: '#171006', accent: '#fbbf24', mood: 'floodlit' },
  riverbank: { sky: ['#0a1620', '#03080c'], ground: '#0a1a22', accent: '#38bdf8', mood: 'moonlit' },
  hill_pass: { sky: ['#0b1122', '#04060d'], ground: '#0d1424', accent: '#818cf8', mood: 'moonlit' },
  watchtower: { sky: ['#1c1608', '#0a0703'], ground: '#160f05', accent: '#fbbf24', mood: 'floodlit' },
  open_terrain: { sky: ['#031608', '#010502'], ground: '#04180a', accent: '#4ade80', mood: 'night-vision' },
}

export function drawScene(ctx: CanvasRenderingContext2D, w: number, h: number, seedKey: string, scene: SceneKind, t: number) {
  const rng = mulberry32(hashSeed(seedKey))
  const pal = PALETTES[scene]
  const horizon = h * 0.58

  // sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon)
  skyGrad.addColorStop(0, pal.sky[0])
  skyGrad.addColorStop(1, pal.sky[1])
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, w, horizon)

  // ground
  const groundGrad = ctx.createLinearGradient(0, horizon, 0, h)
  groundGrad.addColorStop(0, pal.ground)
  groundGrad.addColorStop(1, '#000000')
  ctx.fillStyle = groundGrad
  ctx.fillRect(0, horizon, w, h - horizon)

  ctx.strokeStyle = 'rgba(255,255,255,0.06)'
  ctx.beginPath()
  ctx.moveTo(0, horizon)
  ctx.lineTo(w, horizon)
  ctx.stroke()

  // scene-specific silhouettes (seeded so each camera differs slightly)
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  if (scene === 'hill_pass') {
    drawRidge(ctx, w, horizon, rng, 0.6, 0.35)
    drawRidge(ctx, w, horizon, rng, 0.3, 0.5)
  } else if (scene === 'forest_road' || scene === 'open_terrain') {
    for (let i = 0; i < 9; i++) {
      const x = ((i + rng()) / 9) * w
      const th = 10 + rng() * 22
      drawTree(ctx, x, horizon, th)
    }
  } else if (scene === 'fenceline') {
    drawFence(ctx, w, horizon, rng)
  } else if (scene === 'checkpost') {
    drawCheckpost(ctx, w, horizon)
  } else if (scene === 'watchtower') {
    drawWatchtower(ctx, w, horizon)
  } else if (scene === 'riverbank') {
    drawRiver(ctx, w, horizon, t)
  }

  // road/ground perspective path
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  ctx.beginPath()
  ctx.moveTo(w * 0.42, horizon)
  ctx.lineTo(w * 0.58, horizon)
  ctx.lineTo(w * 0.82, h)
  ctx.lineTo(w * 0.18, h)
  ctx.closePath()
  ctx.fill()

  // ambient light source
  if (pal.mood === 'floodlit') {
    const glow = ctx.createRadialGradient(w * 0.5, horizon - 4, 2, w * 0.5, horizon - 4, w * 0.35)
    glow.addColorStop(0, pal.accent + '33')
    glow.addColorStop(1, 'transparent')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
  }

  // wandering figure (ambient life, independent of AI overlays)
  const cycle = (t / 9000 + hashSeed(seedKey) % 100 / 100) % 1
  const fx = w * 0.12 + cycle * w * 0.72
  const fy = horizon + (h - horizon) * 0.32
  drawFigure(ctx, fx, fy, pal.mood === 'night-vision' ? pal.accent : '#cbd5e1')

  // night-vision tint + grain
  if (pal.mood === 'night-vision') {
    ctx.fillStyle = 'rgba(34,197,94,0.05)'
    ctx.fillRect(0, 0, w, h)
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  for (let i = 0; i < 14; i++) {
    const gx = rng() * w
    const gy = rng() * h
    ctx.globalAlpha = rng() * 0.06
    ctx.fillRect(gx, gy, 1, 1)
  }
  ctx.globalAlpha = 1

  // vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.75)
  vg.addColorStop(0, 'transparent')
  vg.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = vg
  ctx.fillRect(0, 0, w, h)

  // scanline sweep
  const sweepY = ((t / 3200) % 1) * h
  const sweepGrad = ctx.createLinearGradient(0, sweepY - 18, 0, sweepY + 18)
  sweepGrad.addColorStop(0, 'transparent')
  sweepGrad.addColorStop(0.5, 'rgba(255,255,255,0.045)')
  sweepGrad.addColorStop(1, 'transparent')
  ctx.fillStyle = sweepGrad
  ctx.fillRect(0, sweepY - 18, w, 36)
}

function drawRidge(ctx: CanvasRenderingContext2D, w: number, horizon: number, rng: () => number, heightFrac: number, alpha: number) {
  ctx.save()
  ctx.fillStyle = `rgba(0,0,0,${alpha})`
  ctx.beginPath()
  ctx.moveTo(0, horizon)
  let x = 0
  while (x < w) {
    const step = 14 + rng() * 20
    x += step
    ctx.lineTo(x, horizon - rng() * horizon * heightFrac)
  }
  ctx.lineTo(w, horizon)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, horizon: number, height: number) {
  ctx.beginPath()
  ctx.moveTo(x, horizon)
  ctx.lineTo(x - height * 0.35, horizon)
  ctx.lineTo(x, horizon - height)
  ctx.lineTo(x + height * 0.35, horizon)
  ctx.closePath()
  ctx.fill()
}

function drawFence(ctx: CanvasRenderingContext2D, w: number, horizon: number, rng: () => number) {
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'
  ctx.lineWidth = 1
  for (let x = 6; x < w; x += 16 + rng() * 4) {
    ctx.beginPath()
    ctx.moveTo(x, horizon)
    ctx.lineTo(x, horizon - 16)
    ctx.stroke()
  }
  for (let row = 0; row < 3; row++) {
    ctx.beginPath()
    ctx.moveTo(0, horizon - 4 - row * 5)
    ctx.lineTo(w, horizon - 4 - row * 5)
    ctx.stroke()
  }
}

function drawCheckpost(ctx: CanvasRenderingContext2D, w: number, horizon: number) {
  ctx.fillRect(w * 0.62, horizon - 26, w * 0.16, 26)
  ctx.fillRect(w * 0.4, horizon - 3, w * 0.24, 3)
}

function drawWatchtower(ctx: CanvasRenderingContext2D, w: number, horizon: number) {
  const x = w * 0.72
  ctx.fillRect(x - 1.5, horizon - 46, 3, 46)
  ctx.fillRect(x - 12, horizon - 56, 24, 12)
}

function drawRiver(ctx: CanvasRenderingContext2D, w: number, horizon: number, t: number) {
  ctx.fillStyle = 'rgba(56,189,248,0.08)'
  for (let i = 0; i < 4; i++) {
    const y = horizon + 6 + i * 7 + Math.sin(t / 1600 + i) * 1.5
    ctx.fillRect(0, y, w, 2)
  }
}

function drawFigure(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.globalAlpha = 0.85
  ctx.beginPath()
  ctx.arc(x, y - 6, 1.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(x, y - 4.5)
  ctx.lineTo(x, y + 3)
  ctx.moveTo(x, y + 3)
  ctx.lineTo(x - 2, y + 8)
  ctx.moveTo(x, y + 3)
  ctx.lineTo(x + 2, y + 8)
  ctx.moveTo(x, y - 2)
  ctx.lineTo(x - 2.5, y + 1)
  ctx.moveTo(x, y - 2)
  ctx.lineTo(x + 2.5, y + 1)
  ctx.stroke()
  ctx.globalAlpha = 1
}
