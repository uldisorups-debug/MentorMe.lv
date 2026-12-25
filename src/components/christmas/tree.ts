/**
 * Ziemassvētku eglīte audeklā: 3D konuss no skuju svītrām, spirālē
 * gaismiņas (pa vienai par katru cilvēku vietnē) un galotnē Auseklītis.
 * Nekādu bibliotēku un bilžu.
 */

type Needle = { a: number; r: number; y: number; dx: number; dy: number; len: number }
type Light = { a: number; r: number; y: number; hue: 0 | 1 | 2; phase: number; at: number }
type Flake = { x: number; y: number; s: number; v: number; sway: number; phase: number }

export type Scene = {
  width: number
  height: number
  tree: { x: number; top: number; height: number }
  needles: Needle[]
  lights: Light[]
  flakes: Flake[]
  glows: HTMLCanvasElement[]
}

const TAU = Math.PI * 2
const TURN_SECONDS = 48
/** Gaismiņas iedegas no apakšas uz augšu, pēdējā iedegas zvaigzne. */
const LIGHT_UP = 2.6
const TIERS = 6
/** Cik augsts ir pats zaļums no visas eglītes vietas (pārējais: zvaigzne un stumbrs). */
const CROWN_TOP = 0.13
const CROWN_BOTTOM = 0.9
/**
 * Zelts, siltā balta, korallis: vietnes krāsas, tikai siltākas. Uz zaļa
 * fona tīrs zelts gaismā izskatās dzeltenzaļš.
 */
const COLORS = ['255,186,72', '255,220,160', '255,104,92']
const GARLAND_TURNS = 5
/** Skats nedaudz no augšas: priekšpuse ir zemāk, tāpēc virtene skaisti nokarājas. */
const TILT = 0.2

/** Vienmēr tā pati eglīte, nevis katru reizi cita. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Rādiuss augstumā y (0 galotne, 1 apakša): zaru kārtas, nevis gluds konuss. */
function profile(y: number): number {
  const tier = y * TIERS
  const inTier = tier - Math.floor(tier)
  return 0.035 + 0.33 * Math.pow(y, 0.92) * (0.7 + 0.3 * inTier)
}

/** Tas pats rādiuss bez pakāpieniem, lai virtene negriežas ar stūriem. */
function smooth(y: number): number {
  return 0.035 + 0.33 * Math.pow(y, 0.92) * 0.9
}

function glow(rgb: string): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  if (!g) return c
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  fill.addColorStop(0, 'rgba(255,255,255,1)')
  fill.addColorStop(0.07, 'rgba(255,250,235,1)')
  fill.addColorStop(0.13, `rgba(${rgb},1)`)
  fill.addColorStop(0.24, `rgba(${rgb},0.36)`)
  fill.addColorStop(0.55, `rgba(${rgb},0.09)`)
  fill.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = fill
  g.fillRect(0, 0, 64, 64)
  return c
}

export function createScene(count: number): Scene {
  const rnd = random(24)
  const needles: Needle[] = Array.from({ length: 5200 }, () => {
    const y = Math.pow(rnd(), 0.62)
    const edge = profile(y)
    // Vairāk skuju pie malas: tur redz zarus, vidū paliek tumšs
    const r = edge * (0.25 + 0.75 * Math.sqrt(rnd()))
    return { a: rnd() * TAU, r, y, dx: 0.55 + rnd() * 0.5, dy: 0.3 + rnd() * 0.4, len: 0.014 + rnd() * 0.02 }
  })

  const n = count > 0 ? Math.min(count, 240) : 60
  const lights: Light[] = Array.from({ length: n }, (_, i) => {
    // Vienāds attālums pa konusa virsmu, tāpēc apakšā to ir vairāk
    const y = 0.05 + 0.93 * Math.sqrt((i + 0.5) / n)
    return {
      a: i * 2.399963,
      r: profile(y) * 1.0,
      y,
      hue: i % 7 === 3 ? 2 : i % 3 === 0 ? 1 : 0,
      phase: rnd() * TAU,
      at: (1 - y) * LIGHT_UP,
    }
  })

  const flakes: Flake[] = Array.from({ length: 90 }, () => ({
    x: rnd(),
    y: rnd(),
    s: 0.5 + rnd() * 1.3,
    v: 0.018 + rnd() * 0.03,
    sway: 4 + rnd() * 12,
    phase: rnd() * TAU,
  }))

  return {
    width: 0,
    height: 0,
    tree: { x: 0, top: 0, height: 0 },
    needles,
    lights,
    flakes,
    glows: COLORS.map(glow),
  }
}

/** Auseklītis: astoņi rombi ap centru, katrs ar gaišo un tumšo pusi. */
function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, power: number) {
  ctx.save()
  ctx.translate(x, y)
  for (let i = 0; i < 8; i++) {
    const long = i % 2 === 0
    const tip = size * (long ? 1 : 0.72)
    const waist = size * 0.36
    ctx.save()
    ctx.rotate((i * TAU) / 8)
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(side * waist * Math.sin(TAU / 16), -waist * Math.cos(TAU / 16))
      ctx.lineTo(0, -tip)
      ctx.closePath()
      ctx.fillStyle = side < 0 ? '#fbeeb8' : '#d3a92f'
      ctx.globalAlpha = 0.25 + 0.75 * power
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.restore()
}

export function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, time: number) {
  const { width, height, tree } = scene
  if (!width || !tree.height) return
  ctx.clearRect(0, 0, width, height)

  const h = tree.height
  const turn = (time / TURN_SECONDS) * TAU
  const yOf = (y: number) => tree.top + h * (CROWN_TOP + (CROWN_BOTTOM - CROWN_TOP) * y)
  const lit = Math.min(time / LIGHT_UP, 1)

  // Silta gaisma aiz eglītes un uz sniega zem tās
  const auraY = tree.top + h * 0.53
  const aura = ctx.createRadialGradient(tree.x, auraY, 0, tree.x, auraY, h * 0.5)
  aura.addColorStop(0, `rgba(255,186,72,${0.2 * lit})`)
  aura.addColorStop(0.5, `rgba(255,186,72,${0.07 * lit})`)
  aura.addColorStop(1, 'rgba(255,186,72,0)')
  ctx.fillStyle = aura
  ctx.fillRect(tree.x - h * 0.5, auraY - h * 0.5, h, h)

  ctx.save()
  ctx.translate(tree.x, tree.top + h * 0.955)
  ctx.scale(1, 0.13)
  const ground = ctx.createRadialGradient(0, 0, 0, 0, 0, h * 0.46)
  ground.addColorStop(0, `rgba(255,240,205,${0.1 + 0.22 * lit})`)
  ground.addColorStop(1, 'rgba(255,240,205,0)')
  ctx.fillStyle = ground
  ctx.beginPath()
  ctx.arc(0, 0, h * 0.46, 0, TAU)
  ctx.fill()
  ctx.restore()

  // Stumbrs
  ctx.fillStyle = '#3a2a22'
  ctx.fillRect(tree.x - h * 0.016, yOf(0.99), h * 0.032, tree.top + h * 0.955 - yOf(0.99))

  // Skujas četros dziļuma slāņos: viens ceļš slānim, lai telefons nesvīst
  const greens = ['#0a211d', '#0f2f28', '#174537', '#28624c']
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(h * 0.0023, 0.7)
  greens.forEach((color, layer) => {
    ctx.beginPath()
    for (const p of scene.needles) {
      const depth = Math.cos(p.a + turn)
      // Aizmugures skujas priekšējās tāpat aizsedz
      if (depth < -0.3) continue
      if (Math.min(Math.floor((depth + 1) * 2), 3) !== layer) continue
      const side = Math.sin(p.a + turn)
      const x = tree.x + side * p.r * h
      const y = yOf(p.y) + depth * p.r * TILT * h * 0.5
      ctx.moveTo(x, y)
      ctx.lineTo(x + side * p.dx * p.len * h, y + p.dy * p.len * h)
    }
    ctx.strokeStyle = color
    ctx.stroke()
  })

  // Zelta virtene: plāna, iet pa spirāli un pazūd aiz eglītes
  ctx.lineWidth = Math.max(h * 0.0026, 0.9)
  ctx.strokeStyle = '#e8c547'
  const steps = GARLAND_TURNS * 40
  for (let i = 0; i < steps; i++) {
    const at = (k: number) => {
      const y = 0.06 + 0.9 * (k / steps)
      const a = (k / 40) * TAU + turn
      const depth = Math.cos(a)
      return { x: tree.x + Math.sin(a) * smooth(y) * h, y: yOf(y) + depth * smooth(y) * TILT * h, depth }
    }
    const from = at(i)
    const to = at(i + 1)
    if (from.depth < 0) continue
    ctx.globalAlpha = 0.55 * lit * Math.min(from.depth * 1.6, 1)
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  // Gaismiņas: parastā uzklāšana, jo 'lighter' uz zaļa zeltu padara zaļganu
  for (const l of scene.lights) {
    const on = Math.min(Math.max((time - l.at) / 0.5, 0), 1)
    if (on === 0) continue
    const depth = Math.cos(l.a + turn)
    const x = tree.x + Math.sin(l.a + turn) * l.r * h
    const front = (depth + 1) / 2
    const twinkle = 0.82 + 0.18 * Math.sin(time * 1.3 + l.phase)
    const size = h * (0.055 + 0.065 * front) * (0.9 + 0.1 * twinkle)
    ctx.globalAlpha = on * twinkle * (0.12 + 0.88 * front * front)
    ctx.drawImage(scene.glows[l.hue], x - size / 2, yOf(l.y) + depth * l.r * TILT * h * 0.5 - size / 2, size, size)
  }

  // Zvaigzne
  const power = Math.min(Math.max((time - LIGHT_UP) / 0.8, 0), 1)
  const starY = tree.top + h * 0.085
  const halo = h * 0.36 * (0.95 + 0.05 * Math.sin(time * 0.9))
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.6 * power
  ctx.drawImage(scene.glows[0], tree.x - halo / 2, starY - halo / 2, halo, halo)
  ctx.globalCompositeOperation = 'source-over'
  ctx.globalAlpha = 1
  drawStar(ctx, tree.x, starY, h * 0.07, power)

  // Sniegs redzams tikai eglītes gaismā, lai virs teksta nav punktiņu
  ctx.fillStyle = '#fffffe'
  for (const f of scene.flakes) {
    const y = (f.y + time * f.v) % 1
    const x = tree.x + (f.x - 0.5) * h * 1.7 + Math.sin(time * 0.5 + f.phase) * f.sway
    // Malās izgaist, lai sniegs neapraujas pie sadaļas robežas
    const away = Math.hypot(x - tree.x, y * height - auraY) / (h * 0.85)
    if (away >= 1) continue
    ctx.globalAlpha = 0.75 * (1 - away) * Math.sin(y * Math.PI)
    ctx.beginPath()
    ctx.arc(x, y * height, f.s, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
