'use client'

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { todayInRiga } from '@/lib/event-utils'
import { drawScene, createScene } from './tree'

const noSubscribe = () => () => {}

/** 30 kadri sekundē: lēnai kustībai pietiek, un telefons mazāk tērē. */
const FRAME_MS = 1000 / 30
/** Ja ierīce nevelk (vidēji lēnāk par ~18 kadriem), paliek nekustīga bilde. */
const TOO_SLOW_MS = 55
const SAMPLE = 45

/**
 * Eglīte un sniegs vienā audeklā aiz teksta. Kustas tikai tad, kad ir
 * redzama; ar "mazāk kustību" uzzīmējam vienu mierīgu kadru.
 */
export function ChristmasScene({
  lights,
  until,
  children,
}: {
  lights: number
  until: string
  children: ReactNode
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const treeRef = useRef<HTMLDivElement>(null)

  // Lapa ir kešā diennakti, tāpēc datumu pārbauda arī pārlūks
  const active = useSyncExternalStore(
    noSubscribe,
    () => todayInRiga() <= until,
    () => todayInRiga() <= until
  )

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const slot = treeRef.current
    const ctx = canvas?.getContext('2d')
    if (!section || !canvas || !slot || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = createScene(lights)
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
      const tree = slot.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(box.width * dpr)
      canvas.height = Math.round(box.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scene.width = box.width
      scene.height = box.height
      scene.tree = {
        x: tree.left - box.left + tree.width / 2,
        top: tree.top - box.top,
        height: tree.height,
      }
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
      if (elapsed < 3) return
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
  }, [lights, active])

  if (!active) return null

  return (
    <section ref={sectionRef} className="relative -mb-10 overflow-hidden px-6 sm:-mb-14">
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      <div className="relative mx-auto grid max-w-5xl items-center gap-2 pt-6 pb-4 text-center lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:pt-4 lg:text-left">
        {/* Vieta eglītei: telefonā virs teksta, datorā pa labi */}
        <div ref={treeRef} aria-hidden="true" className="h-[19rem] sm:h-[23rem] lg:order-2 lg:h-[30rem]" />
        <div className="pb-6">{children}</div>
      </div>
    </section>
  )
}
