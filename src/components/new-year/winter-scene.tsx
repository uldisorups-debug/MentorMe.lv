'use client'

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { todayInRiga } from '@/lib/event-utils'
import { createScene, drawScene, layoutScene } from './sky'

const noSubscribe = () => () => {}

/** 30 kadri sekundē: lēnai kustībai pietiek, un telefons mazāk tērē. */
const FRAME_MS = 1000 / 30
/** Ja ierīce nevelk (vidēji lēnāk par ~18 kadriem), paliek nekustīga bilde. */
const TOO_SLOW_MS = 55
const SAMPLE = 45

/**
 * Ziemas nakts vienā audeklā aiz teksta. Kustas tikai tad, kad ir
 * redzama; ar "mazāk kustību" uzzīmējam vienu mierīgu kadru.
 */
export function WinterScene({
  stars,
  until,
  children,
}: {
  stars: number
  until: string
  children: ReactNode
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const yearRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  // Lapa ir kešā diennakti, tāpēc datumu pārbauda arī pārlūks
  const active = useSyncExternalStore(
    noSubscribe,
    () => todayInRiga() <= until,
    () => todayInRiga() <= until
  )

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const year = yearRef.current
    const text = textRef.current
    const ctx = canvas?.getContext('2d')
    if (!section || !canvas || !year || !text || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = createScene(stars)
    let frame = 0
    let visible = false
    let elapsed = 0
    let last = 0
    let frames = 0
    let spent = 0
    let slow = false

    const paint = () => drawScene(ctx, scene, still ? 60 : elapsed)

    const resize = () => {
      const box = section.getBoundingClientRect()
      const inside = (el: HTMLElement) => {
        const r = el.getBoundingClientRect()
        return { x: r.left - box.left, y: r.top - box.top, width: r.width, height: r.height }
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(box.width * dpr)
      canvas.height = Math.round(box.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scene.width = box.width
      scene.height = box.height
      scene.digits = inside(year)
      scene.text = inside(text)
      layoutScene(scene, dpr)
      paint()
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const delta = now - last
      if (delta < FRAME_MS - 2) return
      last = now
      // Pēc pauzes laiks turpinās no tās pašas vietas, nevis palec
      elapsed += Math.min(delta / 1000, 0.1)
      paint()
      // Pirmās sekundes neskaitām: tad pārlūks vēl ielādē lapu
      if (elapsed < 5) return
      spent += delta
      if (++frames < SAMPLE) return
      slow = spent / frames > TOO_SLOW_MS
      frames = 0
      spent = 0
      if (slow) cancelAnimationFrame(frame)
    }
    const update = () => {
      cancelAnimationFrame(frame)
      if (still || slow || !visible || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(section)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    io.observe(section)
    document.addEventListener('visibilitychange', update)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [stars, active])

  if (!active) return null

  return (
    <section ref={sectionRef} className="relative -mb-10 overflow-hidden px-6 sm:-mb-14">
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      {/* Apakšā vieta ainavai, tāpēc teksts beidzas virs meža */}
      <div className="relative mx-auto grid max-w-5xl items-center gap-6 pt-12 pb-52 text-center lg:grid-cols-[1.12fr_1fr] lg:gap-12 lg:pt-16 lg:pb-60 lg:text-left">
        {/* Vieta skaitlim 2027: telefonā virs teksta, datorā pa labi */}
        <div ref={yearRef} aria-hidden="true" className="mx-auto h-28 w-full max-w-[21rem] sm:h-36 sm:max-w-md lg:order-2 lg:h-44" />
        <div ref={textRef}>{children}</div>
      </div>
    </section>
  )
}
