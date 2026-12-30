/**
 * Apsnigušais mežs zem zvaigznēm. Zīmē vienreiz (un mainot izmēru)
 * atsevišķā audeklā, tāpēc katrā kadrā tas neko nemaksā.
 */

type Ctx = CanvasRenderingContext2D

/** Vienmēr tas pats mežs, nevis katru reizi cits. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Cik augsta ir ainava lapas apakšā. Teksts beidzas virs tās. */
export function landscapeHeight(width: number): number {
  return Math.min(Math.max(width * 0.17, 176), 236)
}

/** Lēzena sniega līnija: trīs viļņi, kas neatkārtojas acīmredzami. */
function ridge(x: number, y: number, size: number, seed: number): number {
  return (
    y +
    Math.sin(x * 0.0041 + seed) * size +
    Math.sin(x * 0.0113 + seed * 2.3) * size * 0.38 +
    Math.sin(x * 0.0021 + seed * 0.7) * size * 0.8
  )
}

function hill(ctx: Ctx, width: number, bottom: number, line: (x: number) => number, fill: CanvasGradient | string) {
  ctx.beginPath()
  ctx.moveTo(0, bottom)
  for (let x = 0; x <= width + 8; x += 8) ctx.lineTo(x, line(x))
  ctx.lineTo(width + 8, bottom)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function vertical(ctx: Ctx, from: number, to: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, from, 0, to)
  for (const [at, color] of stops) g.addColorStop(at, color)
  return g
}

/** Egle ar sniegu uz zariem. Mēness spīd no kreisās, tāpēc tur sniegs gaišāks. */
function fir(ctx: Ctx, x: number, base: number, h: number, bark: string, snow: string, power: number, rnd: () => number) {
  const rows = Math.max(4, Math.round(4 + h / 26))
  const half = h * (0.2 + rnd() * 0.05)
  const lean = (rnd() - 0.5) * h * 0.02
  ctx.fillStyle = bark
  ctx.fillRect(x - h * 0.014, base - h * 0.12, h * 0.028, h * 0.13)

  for (let r = rows - 1; r >= 0; r--) {
    const k = (r + 1) / rows
    const top = base - h + (r / rows) * h * 0.86
    const drop = h * (0.13 + 0.16 * k)
    const w = half * Math.pow(k, 0.85) * (0.92 + rnd() * 0.16)
    const cx = x + lean * (1 - k)
    const low = Math.min(top + drop, base - h * 0.03)
    const teeth = 5

    ctx.beginPath()
    ctx.moveTo(cx, top)
    ctx.quadraticCurveTo(cx - w * 0.32, top + (low - top) * 0.62, cx - w, low)
    for (let i = 1; i < teeth * 2; i++) {
      const px = cx - w + (w * 2 * i) / (teeth * 2)
      const lift = i % 2 ? h * 0.03 : h * 0.002
      ctx.lineTo(px, low - lift + h * 0.018 * Math.sin((i / (teeth * 2)) * Math.PI))
    }
    ctx.lineTo(cx + w, low)
    ctx.quadraticCurveTo(cx + w * 0.32, top + (low - top) * 0.62, cx, top)
    ctx.fillStyle = bark
    ctx.fill()

    for (const side of [-1, 1]) {
      const thick = h * (0.026 + rnd() * 0.02)
      ctx.beginPath()
      ctx.moveTo(cx, top)
      ctx.quadraticCurveTo(cx + side * w * 0.32, top + (low - top) * 0.62, cx + side * w, low)
      ctx.quadraticCurveTo(cx + side * w * 0.72, low - thick * 0.2, cx + side * w * 0.55, low - (low - top) * 0.2)
      ctx.quadraticCurveTo(cx + side * w * 0.3, low - (low - top) * 0.18, cx + side * w * 0.2, top + (low - top) * 0.62)
      ctx.closePath()
      ctx.globalAlpha = power * (side < 0 ? 1 : 0.5)
      ctx.fillStyle = snow
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }
}

/** Namiņš ar gaismu logā: vienīgais siltais punkts sniegā. */
function cabin(ctx: Ctx, x: number, base: number, s: number) {
  const spill = ctx.createRadialGradient(x, base, 0, x, base, s * 2.6)
  spill.addColorStop(0, 'rgba(255,190,90,0.5)')
  spill.addColorStop(1, 'rgba(255,190,90,0)')
  ctx.save()
  ctx.translate(0, base)
  ctx.scale(1, 0.32)
  ctx.translate(0, -base)
  ctx.fillStyle = spill
  ctx.fillRect(x - s * 2.6, base - s * 1.2, s * 5.2, s * 3.8)
  ctx.restore()

  ctx.fillStyle = '#1a1622'
  ctx.fillRect(x - s * 0.72, base - s * 0.62, s * 1.44, s * 0.66)
  // Skurstenis un jumts ar sniegu
  ctx.fillRect(x + s * 0.3, base - s * 1.28, s * 0.17, s * 0.5)
  ctx.fillStyle = '#d9e5f6'
  ctx.fillRect(x + s * 0.27, base - s * 1.33, s * 0.23, s * 0.08)
  ctx.beginPath()
  ctx.moveTo(x - s * 0.98, base - s * 0.52)
  ctx.quadraticCurveTo(x - s * 0.4, base - s * 1.02, x, base - s * 1.24)
  ctx.quadraticCurveTo(x + s * 0.4, base - s * 1.02, x + s * 0.98, base - s * 0.52)
  ctx.quadraticCurveTo(x + s * 0.9, base - s * 0.44, x + s * 0.78, base - s * 0.52)
  ctx.lineTo(x, base - s * 1.02)
  ctx.lineTo(x - s * 0.78, base - s * 0.52)
  ctx.quadraticCurveTo(x - s * 0.9, base - s * 0.44, x - s * 0.98, base - s * 0.52)
  ctx.fill()

  // Logs un durvis
  ctx.save()
  ctx.shadowColor = 'rgba(255,186,72,0.95)'
  ctx.shadowBlur = s * 0.9
  ctx.fillStyle = '#ffcf7a'
  ctx.fillRect(x - s * 0.44, base - s * 0.45, s * 0.34, s * 0.28)
  ctx.fillRect(x + s * 0.14, base - s * 0.45, s * 0.26, s * 0.49)
  ctx.restore()
  ctx.fillStyle = '#1a1622'
  ctx.fillRect(x - s * 0.285, base - s * 0.45, s * 0.03, s * 0.28)
  ctx.fillRect(x - s * 0.44, base - s * 0.325, s * 0.34, s * 0.03)
}

/** @returns vieta, kur no skursteņa ceļas dūmi */
export function drawLandscape(ctx: Ctx, width: number, height: number, cabinX: number): { x: number; y: number; s: number } {
  const rnd = random(27)
  const land = landscapeHeight(width)
  const top = height - land
  ctx.clearRect(0, 0, width, height)

  // Tālie pakalni miglā
  hill(ctx, width, height, (x) => ridge(x, top + land * 0.2, 13, 1.2), vertical(ctx, top, top + land * 0.6, [[0, '#22314f'], [1, '#18233b']]))

  // Tālais mežs
  const farLine = (x: number) => ridge(x, top + land * 0.42, 8, 4.1)
  for (let x = -10; x < width + 20; x += 9 + rnd() * 13) {
    fir(ctx, x, farLine(x) + 6, 24 + rnd() * 30, '#152039', '#9db4d6', 0.38, rnd)
  }

  // Mēness apspīdēts lauks
  const field = (x: number) => ridge(x, top + land * 0.47, 9, 2.6)
  hill(ctx, width, height, field, vertical(ctx, top + land * 0.38, height, [[0, '#8199c2'], [0.35, '#4c608a'], [1, '#1a2138']]))

  // Vidējās egles pudurīšos; ap namiņu paliek klajums
  const s = Math.min(Math.max(width * 0.024, 20), 32)
  const firs: { x: number; h: number }[] = []
  for (let x = -20; x < width + 40; x += 20 + rnd() * 46) {
    if (Math.abs(x - cabinX) < s * 3.4) continue
    if (Math.sin(x * 0.011 + 1) + rnd() * 0.9 < 0.1) continue
    firs.push({ x, h: land * (0.34 + rnd() * 0.3) })
  }
  firs.push({ x: cabinX - s * 2.5, h: land * 0.52 }, { x: cabinX + s * 2.7, h: land * 0.44 })
  for (const f of firs) fir(ctx, f.x, field(f.x) + land * 0.1, f.h, '#101a2c', '#c9d9ef', 0.8, rnd)

  const cabinBase = field(cabinX) + land * 0.13
  cabin(ctx, cabinX, cabinBase, s)

  // Tuvais sniegs, kas apakšā pāriet lapas fonā
  const near = (x: number) => ridge(x, top + land * 0.7, 10, 5.4)
  hill(ctx, width, height, near, vertical(ctx, top + land * 0.6, height, [[0, '#a9bedf'], [0.28, '#6076a1'], [0.7, '#232d49'], [1, '#0f0e17']]))

  // Tuvās egles ierāmē malas
  const edge = Math.min(width * 0.09, 130)
  const big = width < 640 ? [[0.02, 0.72], [0.97, 0.86]] : [[0.012, 1.02], [0.06, 0.72], [0.985, 1.1], [0.93, 0.76], [0.11, 0.5]]
  for (const [at, size] of big) {
    const x = at < 0.5 ? at * width + edge * 0.05 : at * width
    fir(ctx, x, near(x) + land * 0.16, land * size, '#0b1322', '#e4edfa', 0.9, rnd)
  }

  // Mīksta pāreja uz lapas fonu
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = vertical(ctx, height - land * 0.24, height, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']])
  ctx.fillRect(0, height - land * 0.24, width, land * 0.24)
  ctx.globalCompositeOperation = 'source-over'

  return { x: cabinX + s * 0.385, y: cabinBase - s * 1.36, s }
}
