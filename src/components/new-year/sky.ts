/**
 * Jaunā gada debesis: ziemeļblāzma, sniegs un zvaigznes (pa vienai par
 * katru cilvēku vietnē), kas no visām malām salido skaitlī 2027.
 * Nekādu bibliotēku un bilžu.
 */
import { drawLandscape, landscapeHeight, random } from './landscape'

type Point = { x: number; y: number }
type Star = Point & { from: Point; delay: number; size: number; hue: 0 | 1 | 2; phase: number; next: number }
type Flake = { x: number; y: number; s: number; v: number; sway: number; phase: number }
export type Box = { x: number; y: number; width: number; height: number }

export type Scene = {
  width: number
  height: number
  digits: Box
  text: Box
  stars: Star[]
  dust: (Point & { s: number; phase: number })[]
  flakes: Flake[]
  glows: HTMLCanvasElement[]
  ray: HTMLCanvasElement
  aurora: HTMLCanvasElement
  smoke: HTMLCanvasElement
  land: HTMLCanvasElement
  chimney: { x: number; y: number; s: number }
}

const TAU = Math.PI * 2
const YEAR = '2027'
const ADVANCE = 1.4
/** Zvaigznes salido, tad iedegas līnijas starp tām. */
const FLY = 2.1
const GATHERED = 3.6
/** Zelts, silti balts, ledus zils. */
const COLORS = ['255,205,98', '255,240,208', '176,211,255']

const smooth = (v: number) => {
  const k = Math.min(Math.max(v, 0), 1)
  return k * k * (3 - 2 * k)
}

function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Point[] {
  return Array.from({ length: 41 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 40) * Math.PI) / 180
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }
  })
}

/** Cipari laukumā 1 × 1.6, kā viena nepārtraukta līnija. */
const GLYPHS: Record<string, Point[]> = {
  '2': [...arc(0.5, 0.46, 0.46, 0.46, 188, 398), { x: 0.02, y: 1.6 }, { x: 1, y: 1.6 }],
  '0': arc(0.5, 0.8, 0.48, 0.8, -90, 270),
  '7': [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.68, y: 0.58 }, { x: 0.48, y: 1.08 }, { x: 0.36, y: 1.6 }],
}

function lengthOf(line: Point[]): number {
  let sum = 0
  for (let i = 1; i < line.length; i++) sum += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y)
  return sum
}

/** `count` punkti vienādos attālumos pa līniju. */
function along(line: Point[], count: number, closed: boolean): Point[] {
  const at = [0]
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
  const total = at[at.length - 1]
  return Array.from({ length: count }, (_, i) => {
    const d = (total * i) / Math.max(closed ? count : count - 1, 1)
    // Komatskaitļu kļūdas dēļ pēdējais punkts var iznākt mazliet aiz līnijas gala
    const found = at.findIndex((v) => v >= d)
    const k = found < 0 ? line.length - 1 : Math.max(found, 1)
    const f = (d - at[k - 1]) / (at[k] - at[k - 1] || 1)
    return { x: line[k - 1].x + (line[k].x - line[k - 1].x) * f, y: line[k - 1].y + (line[k].y - line[k - 1].y) * f }
  })
}

function glow(rgb: string): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  if (!g) return c
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  fill.addColorStop(0, 'rgba(255,255,255,1)')
  fill.addColorStop(0.1, 'rgba(255,253,245,1)')
  fill.addColorStop(0.16, `rgba(${rgb},0.8)`)
  fill.addColorStop(0.32, `rgba(${rgb},0.22)`)
  fill.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = fill
  g.fillRect(0, 0, 64, 64)
  return c
}

function puff(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 48
  const g = c.getContext('2d')
  if (!g) return c
  const fill = g.createRadialGradient(24, 24, 0, 24, 24, 24)
  fill.addColorStop(0, 'rgba(203,216,238,1)')
  fill.addColorStop(1, 'rgba(203,216,238,0)')
  g.fillStyle = fill
  g.fillRect(0, 0, 48, 48)
  return c
}

/** Viens ziemeļblāzmas stars: apakšā asāks, uz augšu izgaist violets. */
function rayStrip(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1
  c.height = 128
  const g = c.getContext('2d')
  if (!g) return c
  const fill = g.createLinearGradient(0, 0, 0, 128)
  fill.addColorStop(0, 'rgba(128,110,230,0)')
  fill.addColorStop(0.45, 'rgba(104,132,226,0.35)')
  fill.addColorStop(0.72, 'rgba(72,205,178,0.85)')
  fill.addColorStop(0.82, 'rgba(110,228,196,1)')
  fill.addColorStop(1, 'rgba(72,205,178,0)')
  g.fillStyle = fill
  g.fillRect(0, 0, 1, 128)
  return c
}

export function createScene(count: number): Scene {
  const rnd = random(7)
  const n = Math.min(Math.max(count > 0 ? count : 72, 24), 260)

  const lengths = [...YEAR].map((d) => lengthOf(GLYPHS[d]))
  const total = lengths.reduce((a, b) => a + b, 0)
  const shares = lengths.map((l) => Math.round((l / total) * n))
  // Noapaļošanas atlikums tiek nullei, lai zvaigžņu ir tieši tik, cik cilvēku
  shares[1] += n - shares.reduce((a, b) => a + b, 0)

  let first = 0
  const stars: Star[] = [...YEAR].flatMap((d, i) => {
    const closed = d === '0'
    const start = first
    first += shares[i]
    return along(GLYPHS[d], shares[i], closed).map((p, k, all) => ({
      x: p.x + i * ADVANCE,
      y: p.y,
      from: { x: rnd(), y: rnd() * 0.85 },
      delay: 0.25 + rnd() * 1.1,
      size: 0.75 + rnd() * 0.6,
      hue: (rnd() < 0.62 ? 0 : rnd() < 0.6 ? 1 : 2) as 0 | 1 | 2,
      phase: rnd() * TAU,
      // Uz kuru zvaigzni iet līnija; -1, ja cipars beidzas
      next: k < all.length - 1 ? start + k + 1 : closed ? start : -1,
    }))
  })

  const aurora = document.createElement('canvas')
  aurora.width = 200
  aurora.height = 160

  return {
    width: 0,
    height: 0,
    digits: { x: 0, y: 0, width: 0, height: 0 },
    text: { x: 0, y: 0, width: 0, height: 0 },
    stars,
    dust: Array.from({ length: 150 }, () => ({ x: rnd(), y: Math.pow(rnd(), 1.3), s: 0.4 + rnd() * 0.7, phase: rnd() * TAU })),
    flakes: Array.from({ length: 130 }, () => {
      const near = rnd()
      return { x: rnd(), y: rnd(), s: 0.7 + near * near * 2.1, v: 0.025 + near * 0.05, sway: 6 + rnd() * 16, phase: rnd() * TAU }
    }),
    glows: COLORS.map(glow),
    ray: rayStrip(),
    aurora,
    smoke: puff(),
    land: document.createElement('canvas'),
    chimney: { x: 0, y: 0, s: 0 },
  }
}

/** Pārzīmē ainavu jaunam izmēram. */
export function layoutScene(scene: Scene, dpr: number) {
  const { width, height, digits, land } = scene
  land.width = Math.round(width * dpr)
  land.height = Math.round(height * dpr)
  const ctx = land.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  scene.chimney = drawLandscape(ctx, width, height, digits.x + digits.width * 0.5)
}

/** Zīmē mazā audeklā; palielinot stari saplūst mīkstā lentē bez kantēm. */
function drawAurora({ aurora, ray, text, width, height }: Scene, horizon: number, time: number) {
  const ctx = aurora.getContext('2d')
  if (!ctx) return
  const scale = aurora.height / height
  const beside = text.width < width * 0.6
  ctx.clearRect(0, 0, aurora.width, aurora.height)
  for (let i = 0; i < aurora.width; i++) {
    const u = i / aurora.width
    const fold = Math.sin(u * 7 + 2.4 + time * 0.09) + Math.sin(u * 13.7 - 1.4 - time * 0.13) * 0.6
    const ripple = 0.75 + 0.25 * Math.sin(u * 61 + time * 0.5 + fold * 2)
    const clear = beside ? 0.2 + 0.8 * smooth((u * width - text.x - text.width * 0.7) / (width * 0.22)) : 1
    const strength = smooth(0.58 + 0.4 * fold) * ripple * clear * smooth(u * 4) * smooth((1 - u) * 4)
    if (strength < 0.02) continue
    const low = horizon - height * (0.06 + 0.09 * Math.sin(u * 5.2 + 0.8 + time * 0.07))
    const tall = height * (0.46 + 0.14 * Math.sin(u * 9 + time * 0.11))
    ctx.globalAlpha = 0.26 * strength
    ctx.drawImage(ray, i, (low - tall) * scale, 1, tall * scale)
  }
}

export function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, time: number) {
  const { width, height, digits, text } = scene
  if (!width || !digits.width) return
  const horizon = height - landscapeHeight(width) * 0.72
  ctx.clearRect(0, 0, width, height)

  // Aukstas debesis, kas augšā pāriet lapas fonā
  const night = ctx.createLinearGradient(0, 0, 0, horizon + 40)
  night.addColorStop(0, 'rgba(20,28,56,0)')
  night.addColorStop(0.55, 'rgba(22,34,70,0.55)')
  night.addColorStop(1, 'rgba(48,72,118,0.75)')
  ctx.fillStyle = night
  ctx.fillRect(0, 0, width, horizon + 40)

  // Ziemeļblāzma; blakus tekstam, nevis aiz tā
  drawAurora(scene, horizon, time)
  ctx.globalCompositeOperation = 'lighter'
  ctx.drawImage(scene.aurora, 0, 0, width, height)

  // Tālās zvaigznītes
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#e6eeff'
  for (const d of scene.dust) {
    ctx.globalAlpha = 0.16 + 0.2 * Math.sin(time * 0.7 + d.phase)
    if (ctx.globalAlpha < 0.02) continue
    ctx.fillRect(d.x * width, d.y * horizon * 0.9, d.s, d.s)
  }

  // Skaitlis 2027
  const unit = digits.width / (ADVANCE * (YEAR.length - 1) + 1)
  const placed = scene.stars.map((s) => {
    const k = smooth((time - s.delay) / FLY)
    const tx = digits.x + s.x * unit
    const ty = digits.y + (digits.height - 1.6 * unit) / 2 + s.y * unit
    const fx = s.from.x * width
    const fy = s.from.y * horizon
    return {
      x: fx + (tx - fx) * k + Math.sin(k * Math.PI) * 26 * Math.cos(s.phase),
      y: fy + (ty - fy) * k + Math.sin(k * Math.PI) * 26 * Math.sin(s.phase),
    }
  })

  const linked = smooth((time - GATHERED) / 1.4)
  if (linked > 0) {
    ctx.strokeStyle = '#ffd98a'
    ctx.lineWidth = Math.max(unit * 0.014, 0.8)
    ctx.globalAlpha = 0.42 * linked
    ctx.beginPath()
    scene.stars.forEach((s, i) => {
      if (s.next < 0) return
      ctx.moveTo(placed[i].x, placed[i].y)
      ctx.lineTo(placed[s.next].x, placed[s.next].y)
    })
    ctx.stroke()
  }

  // Kad visas ir vietā, skaitlis vienreiz uzmirdz
  const flash = Math.exp(-Math.pow((time - GATHERED - 0.5) / 0.45, 2))
  ctx.globalCompositeOperation = 'lighter'
  scene.stars.forEach((s, i) => {
    const twinkle = 0.84 + 0.16 * Math.sin(time * 1.5 + s.phase)
    const size = unit * 0.34 * s.size * (1 + 0.7 * flash) * (0.94 + 0.06 * twinkle)
    ctx.globalAlpha = Math.min(twinkle * smooth(time / 0.6) + 0.3 * flash, 1)
    ctx.drawImage(scene.glows[s.hue], placed[i].x - size / 2, placed[i].y - size / 2, size, size)
  })

  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  ctx.drawImage(scene.land, 0, 0, width, height)

  // Dūmi no skursteņa
  const { chimney } = scene
  for (let i = 0; i < 16; i++) {
    const age = (time * 0.07 + i / 16) % 1
    const size = chimney.s * (0.5 + age * 2)
    const x = chimney.x + Math.sin(age * 6 + time * 0.2) * chimney.s * 0.2 * age + age * chimney.s * 0.9
    ctx.globalAlpha = 0.2 * (1 - age) * smooth(age * 8)
    ctx.drawImage(scene.smoke, x - size / 2, chimney.y - age * chimney.s * 3 - size / 2, size, size)
  }

  // Sniegs; aiz teksta gandrīz nemanāms, lai netraucē lasīt
  ctx.fillStyle = '#f4f8ff'
  for (const f of scene.flakes) {
    const y = ((f.y + time * f.v) % 1) * height
    const x = f.x * width + Math.sin(time * 0.45 + f.phase) * f.sway
    const quiet = x > text.x - 12 && x < text.x + text.width + 12 && y > text.y && y < text.y + text.height
    ctx.globalAlpha = (quiet ? 0.13 : 0.6) * smooth(y / 60) * smooth((height - y) / 70)
    ctx.beginPath()
    ctx.arc(x, y, f.s, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
