import { useEffect, useRef, useState } from "react"
import { animate, cancelFrame, frame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import { useIsLight } from "../hooks/use-is-light"
import { isIntroRunning } from "../lib/intro"
import { createGlobe, EXTENT, project } from "../lib/globe"
import { cn } from "../lib/utils"

const HOME = { lon: 100, lat: 10 }
const CAMPUS = { lon: 107.63, lat: -6.97 }
const TURN = { stiffness: 110, damping: 22 }
const KEYS = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }

const clampLat = (lat) => Math.max(-60, Math.min(60, lat))
const wrapLon = (lon) => ((((Math.round(lon) + 180) % 360) + 360) % 360) - 180

export const Globe = () => {
  const canvas = useRef(null)
  const pin = useRef(null)
  const target = useRef({ ...HOME })
  const drag = useRef(null)
  const [isReady, setIsReady] = useState(false)
  const [center, setCenter] = useState(HOME.lon)
  const isLight = useIsLight()
  const reduced = useReducedMotion()
  const lon = useSpring(HOME.lon, TURN)
  const lat = useSpring(HOME.lat, TURN)
  const daylight = useMotionValue(isLight ? 1 : 0)
  const { scrollY } = useScroll()
  const scrollTurn = useTransform(scrollY, [0, 900], [0, reduced ? 0 : -45])

  useEffect(() => {
    const run = animate(daylight, isLight ? 1 : 0, { duration: reduced ? 0 : 1.4, ease: [0.22, 1, 0.36, 1] })
    return () => run.stop()
  }, [isLight, reduced, daylight])

  useEffect(() => {
    const el = canvas.current
    const loading = new AbortController()
    let paint = null

    const render = () => {
      if (!pin.current) return
      const view = { lon: lon.get() + scrollTurn.get(), lat: lat.get() }
      paint?.({ ...view, daylight: daylight.get() })
      const spot = project(CAMPUS, view)
      pin.current.style.transform = `translate(${spot.x * 50}cqw, ${-spot.y * 50}cqw)`
      pin.current.style.opacity = spot.z > 0.25 ? 1 : 0
    }
    const schedule = () => frame.render(render)
    schedule()

    const stops = [lon, lat, daylight, scrollTurn].map((value) => value.on("change", schedule))
    const observer = new ResizeObserver(schedule)
    observer.observe(el)

    const start = async () => {
      const size = el.clientWidth * window.devicePixelRatio > 700 ? 4096 : 2048
      paint = await createGlobe(el, {
        day: `/earth/day-${size}.webp`,
        night: `/earth/night-${size}.webp`,
        signal: loading.signal,
      })
      if (!paint || loading.signal.aborted) return
      render()
      setIsReady(true)
    }
    const onLost = () => setIsReady(false)
    el.addEventListener("webglcontextlost", onLost)
    const timer = setTimeout(() => start().catch(() => {}), isIntroRunning() ? 1700 : 300)

    return () => {
      clearTimeout(timer)
      cancelFrame(render)
      el.removeEventListener("webglcontextlost", onLost)
      loading.abort()
      stops.forEach((stop) => stop())
      observer.disconnect()
    }
  }, [lon, lat, daylight, scrollTurn])

  const turnTo = (nextLon, nextLat) => {
    target.current = { lon: nextLon, lat: clampLat(nextLat) }
    if (reduced) {
      lon.jump(target.current.lon)
      lat.jump(target.current.lat)
    } else {
      lon.set(target.current.lon)
      lat.set(target.current.lat)
    }
  }

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, ...target.current }
  }

  const onPointerMove = (e) => {
    if (!drag.current) return
    const perPixel = 115 / e.currentTarget.clientWidth
    turnTo(drag.current.lon - (e.clientX - drag.current.x) * perPixel, drag.current.lat + (e.clientY - drag.current.y) * perPixel)
  }

  const onDragEnd = () => {
    if (!drag.current) return
    drag.current = null
    setCenter(target.current.lon)
  }

  const onKeyDown = (e) => {
    const step = KEYS[e.key]
    if (!step) return
    e.preventDefault()
    turnTo(target.current.lon + step[0], target.current.lat + step[1])
    setCenter(target.current.lon)
  }

  const inset = `${-(EXTENT - 1) * 50}%`

  return (
    <div
      role="slider"
      tabIndex={isReady ? 0 : -1}
      aria-label="Turn the Earth"
      aria-valuemin={-180}
      aria-valuemax={180}
      aria-valuenow={wrapLon(center)}
      aria-valuetext={`Centered on longitude ${wrapLon(center)} degrees`}
      onPointerDown={isReady ? onPointerDown : undefined}
      onPointerMove={onPointerMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      onKeyDown={isReady ? onKeyDown : undefined}
      className={cn("@container absolute inset-0 touch-pan-y select-none rounded-full focus-visible:rounded-full", isReady && "cursor-grab active:cursor-grabbing")}
    >
      <img
        src={isLight ? "/earth/poster-day.webp" : "/earth/poster-night.webp"}
        alt=""
        width="1200"
        height="1200"
        fetchPriority="high"
        draggable={false}
        style={{ inset }}
        className={cn("absolute size-[112%] max-w-none", isReady && "invisible")}
      />
      <canvas ref={canvas} aria-hidden="true" style={{ inset }} className={cn("absolute size-[112%]", !isReady && "invisible")} />
      <div ref={pin} className="pointer-events-none absolute left-1/2 top-1/2 transition-opacity duration-150">
        <span className="absolute -left-1 -top-1 size-2 rounded-full bg-primary ring-2 ring-background" />
        <span className="absolute -top-8 left-2 whitespace-nowrap rounded bg-background px-2 py-0.5 text-xs text-foreground sm:text-sm">
          I am here
        </span>
      </div>
    </div>
  )
}
