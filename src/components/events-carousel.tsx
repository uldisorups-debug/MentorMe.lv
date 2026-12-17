'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Cik ilgi redzami vieni trīs pasākumi, pirms nāk nākamie.
 *
 * Baymard Institute: kartītēm ar virsrakstu un dažām birkām pietiek ar
 * 5 līdz 7 sekundēm, teksta pilnām līdz 10. Vienā maiņā ir trīs kartītes
 * (veids, nosaukums, datums, vieta, cena), tāpēc ņemam 8. WCAG 2.2.2:
 * kustībai jābūt apturamai, tāpēc ir pauzes poga, un tā apstājas arī
 * zem peles, ar tastatūras fokusu, ārpus ekrāna un neaktīvā cilnē.
 */
export const CAROUSEL_INTERVAL_MS = 8000
const SLIDE_MS = 700

type Mode = 'base' | 'sm' | 'lg'
/** Telefonā un planšetē viens pasākums, datorā trīs (blakus reklāmas kartītei). */
const PER_PAGE: Record<Mode, number> = { base: 1, sm: 1, lg: 3 }
/**
 * Kopijas beigās, lai aplis būtu nepārtraukts: pēc pēdējā nāk pirmais,
 * nevis visa rinda aizbrauc atpakaļ uz sākumu.
 */
const CLONES = 2 * PER_PAGE.lg - 1

const LG_QUERY = '(min-width: 1024px)'
const SM_QUERY = '(min-width: 640px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function currentMode(): Mode {
  if (window.matchMedia(LG_QUERY).matches) return 'lg'
  if (window.matchMedia(SM_QUERY).matches) return 'sm'
  return 'base'
}

function subscribeToMedia(onChange: () => void) {
  const lists = [LG_QUERY, SM_QUERY, REDUCED_MOTION_QUERY].map((q) => window.matchMedia(q))
  lists.forEach((l) => l.addEventListener('change', onChange))
  return () => lists.forEach((l) => l.removeEventListener('change', onChange))
}

const noSubscribe = () => () => {}

const controlClass =
  'inline-flex size-9 items-center justify-center rounded-full border border-hairline text-mist transition-colors hover:border-gold/50 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'

/**
 * Viena rinda ar pasākumiem, kas pa trim mainās pa apli. Reklāmas kartīte
 * no planšetes uz augšu stāv uz vietas pa kreisi, telefonā tā ir pirmā
 * rindā. Kartītes atnāk no servera gatavas, šeit tikai kustība.
 */
export function EventsCarousel({
  promo,
  items,
  labels,
}: {
  promo: ReactNode
  items: ReactNode[]
  labels: { region: string; prev: string; next: string; pause: string; play: string }
}) {
  // Serverī pieņemam datoru; izkārtojumu tik un tā nosaka CSS
  const mode = useSyncExternalStore(subscribeToMedia, currentMode, () => 'lg' as Mode)
  const reduced = useSyncExternalStore(
    subscribeToMedia,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  )
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false)
  // Vieta rindā pieder konkrētam ekrāna platumam: mainot platumu, sāk no sākuma
  const [slot, setSlot] = useState<{ pos: number; mode: Mode }>({ pos: 0, mode: 'lg' })
  const pos = slot.mode === mode ? slot.pos : 0
  const [animated, setAnimated] = useState(false)
  const [tick, setTick] = useState(0)
  // null: lietotājs nav spiedis pauzi; ar "mazāk kustību" nemainās pats
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = choice ?? !reduced
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  // Kamēr pirksts uz kartītes, nemainām: cilvēks lasa vai velk
  const [held, setHeld] = useState(false)
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)

  const rootRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const touch = useRef<{ x: number; y: number } | null>(null)

  const n = items.length
  // Telefonā reklāmas kartīte ir rindas sākumā, tāpēc vietu ir par vienu vairāk
  const count = mode === 'base' ? n + 1 : n
  const perPage = PER_PAGE[mode]
  const canMove = count > perPage
  const running = canMove && playing && !hovered && !focused && !held && inView && pageVisible

  const place = useCallback(
    (p: number, withAnimation: boolean) => {
      setAnimated(withAnimation)
      setSlot({ pos: p, mode })
    },
    [mode]
  )

  // Mainās tikai tad, kad bloks ir redzams un cilne aktīva
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    })
    io.observe(el)
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const go = useCallback(
    (dir: 1 | -1) => {
      if (!canMove || busy.current) return
      setTick((t) => t + 1)
      const p = pos
      if (reduced) {
        place((((p + dir * perPage) % count) + count) % count, false)
        return
      }
      busy.current = true
      const run = (from: number) => {
        const to = from + dir * perPage
        place(to, true)
        window.setTimeout(() => {
          // Kopija izskatās tieši kā sākums: nemanāmi pārlecam uz īsto vietu
          if (to >= count) place(to - count, false)
          busy.current = false
        }, SLIDE_MS + 50)
      }
      if (dir === -1 && p - perPage < 0) {
        // Atpakaļ no sākuma: vispirms nemanāmi uz kopiju beigās
        place(p + count, false)
        requestAnimationFrame(() => requestAnimationFrame(() => run(p + count)))
      } else {
        run(p)
      }
    },
    [canMove, reduced, perPage, count, place, pos]
  )

  // Taimeris skaita no pēdējās maiņas (tick), nevis no nemanāmās pārlēkšanas
  const goRef = useRef(go)
  useEffect(() => {
    goRef.current = go
  }, [go])
  useEffect(() => {
    if (!running) return
    const id = window.setTimeout(() => goRef.current(1), CAROUSEL_INTERVAL_MS)
    return () => window.clearTimeout(id)
  }, [running, tick])

  /** Vai rindas vieta `i` šobrīd ir redzama (pārējās nav fokusējamas). */
  const shown = (i: number) => !mounted || (i >= pos && i < pos + perPage)
  const offscreen = (i: number) => (mounted && !shown(i) ? true : undefined)
  const base = mode === 'base'

  const slide = 'grid w-full shrink-0 px-2 lg:w-1/3'

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
      className="mt-6"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) setFocused(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Reklāmas kartīte uz vietas: planšetē un datorā */}
        <div className="hidden sm:grid">{promo}</div>

        <div
          className="min-w-0 overflow-hidden lg:col-span-3"
          onTouchStart={(e) => {
            const t = e.touches[0]
            touch.current = { x: t.clientX, y: t.clientY }
            setHeld(true)
          }}
          onTouchCancel={() => {
            touch.current = null
            setHeld(false)
          }}
          onTouchEnd={(e) => {
            setHeld(false)
            const start = touch.current
            touch.current = null
            if (!start) return
            const t = e.changedTouches[0]
            const dx = t.clientX - start.x
            const dy = t.clientY - start.y
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
          }}
        >
          <ul
            aria-live={running ? 'off' : 'polite'}
            className={cn(
              '-mx-2 flex ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              animated && 'transition-transform'
            )}
            style={{
              transform: `translateX(-${(pos * 100) / perPage}%)`,
              transitionDuration: animated ? `${SLIDE_MS}ms` : undefined,
            }}
          >
            {/* Telefonā reklāmas kartīte ir pirmā rindā */}
            <li
              className={cn(slide, 'sm:hidden')}
              inert={base ? offscreen(0) : undefined}
              aria-hidden={base ? offscreen(0) : undefined}
            >
              {promo}
            </li>
            {items.map((item, i) => {
              const at = base ? i + 1 : i
              return (
                <li key={i} className={slide} inert={offscreen(at)} aria-hidden={offscreen(at)}>
                  {item}
                </li>
              )
            })}
            {/* Kopijas aplim: telefonā reklāmas kartīte, citur pirmie pasākumi */}
            {n > 0 && canMove && (
              <>
                <li className={cn(slide, 'sm:hidden')} inert aria-hidden>
                  {promo}
                </li>
                {Array.from({ length: CLONES }, (_, k) => (
                  <li key={`c${k}`} className={cn(slide, 'hidden sm:grid')} inert aria-hidden>
                    {items[k % n]}
                  </li>
                ))}
              </>
            )}
          </ul>
        </div>
      </div>

      {/*
        Zem kustīgās daļas, lai reklāmas kartīte ir tikpat augsta kā pasākumi.
        Telefonā pogu nav: tur velk ar pirkstu, un, kamēr pirksts uz
        kartītes, maiņa stāv.
      */}
      {canMove && (
        <div className="mt-5 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-2 sm:col-start-2 lg:col-[2/5]">
            <div className="relative mr-2 h-0.5 flex-1 overflow-hidden rounded-full bg-hairline">
              {running && (
                <span
                  key={tick}
                  aria-hidden="true"
                  className="absolute inset-0 origin-left bg-gold/70"
                  style={{ animation: `carousel-progress ${CAROUSEL_INTERVAL_MS}ms linear forwards` }}
                />
              )}
            </div>
            <button type="button" className={controlClass} onClick={() => go(-1)} aria-label={labels.prev}>
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={controlClass}
              onClick={() => setChoice(!playing)}
              aria-label={playing ? labels.pause : labels.play}
            >
              {playing ? (
                <Pause className="size-3.5" aria-hidden="true" />
              ) : (
                <Play className="size-3.5" aria-hidden="true" />
              )}
            </button>
            <button type="button" className={controlClass} onClick={() => go(1)} aria-label={labels.next}>
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
