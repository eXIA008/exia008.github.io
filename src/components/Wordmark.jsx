import { useEffect, useLayoutEffect, useRef } from "react"
import { animate, useMotionValue, useScroll, useTransform } from "framer-motion"
import * as M from "framer-motion/m"
import { useLenis } from "lenis/react"
import { Link, useLocation } from "react-router-dom"
import { playsIntro, revealPage } from "../lib/intro"
import { cn } from "../lib/utils"

const DOCKED_SIZE = 34
const HEADER_HEIGHT = 64
const NAME_STYLE = "text-[clamp(3rem,18vw,4.25rem)] font-semibold leading-none tracking-[-0.01em] sm:text-8xl lg:text-7xl xl:text-8xl"

const mix = (from, to, amount) => from + (to - from) * amount

const Name = () => (
  <>
    daisaqha<span className="text-primary">.</span>
  </>
)

export const WordmarkSlot = () => (
  <span data-wordmark-slot className={cn("mb-3 mt-1 block w-max opacity-0 lg:mb-4", NAME_STYLE)}>
    <Name />
  </span>
)

export const Wordmark = () => {
  const name = useRef(null)
  const headerEdge = useRef(null)
  const { pathname } = useLocation()
  const isHome = pathname === "/"
  const lenis = useLenis()
  const { scrollY } = useScroll()
  const layout = useMotionValue(null)
  const intro = useMotionValue(playsIntro ? 1 : 0)

  const place = useTransform(() => {
    const box = layout.get()
    const scroll = scrollY.get()
    const centered = intro.get()
    if (!box) return { x: 0, y: 0, scale: 1 }

    const dock = { x: box.edge, y: (HEADER_HEIGHT - DOCKED_SIZE) / 2, scale: DOCKED_SIZE / box.size }
    const docked = box.slot ? Math.min(Math.max(scroll / (box.slot.y - dock.y), 0), 1) : 1
    const start = box.slot ?? dock
    const rest = { x: mix(start.x, dock.x, docked), y: mix(start.y, dock.y, docked), scale: mix(box.slot ? 1 : dock.scale, dock.scale, docked) }

    const scale = Math.min((box.viewWidth * 0.72) / box.width, 1.8)
    const center = { x: (box.viewWidth - box.width * scale) / 2, y: (box.viewHeight - box.size * scale) / 2, scale }
    return {
      x: mix(rest.x, center.x, centered),
      y: mix(rest.y, center.y, centered),
      scale: mix(rest.scale, center.scale, centered),
    }
  })
  const x = useTransform(() => place.get().x)
  const y = useTransform(() => place.get().y)
  const scale = useTransform(() => place.get().scale)
  const shade = useTransform(scrollY, [0, 160], [0, 1])

  useLayoutEffect(() => {
    const el = name.current
    const slot = document.querySelector("[data-wordmark-slot]")

    const measure = () => {
      const size = parseFloat(getComputedStyle(el).fontSize)
      const rect = slot?.getBoundingClientRect()
      layout.set({
        size,
        width: el.offsetWidth,
        edge: headerEdge.current.getBoundingClientRect().left,
        viewWidth: document.documentElement.clientWidth,
        viewHeight: window.innerHeight,
        slot: rect ? { x: rect.left, y: rect.top + window.scrollY } : null,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    observer.observe(document.documentElement)
    if (slot) observer.observe(slot)
    return () => observer.disconnect()
  }, [pathname, layout])

  useEffect(() => {
    if (!intro.get()) return
    let run
    let timer
    let isStopped = false
    document.fonts.ready.then(() => {
      if (isStopped) return
      run = animate(intro, 0, { delay: 0.4, duration: 1, ease: [0.76, 0, 0.24, 1] })
      timer = setTimeout(revealPage, 1100)
    })
    return () => {
      isStopped = true
      run?.stop()
      clearTimeout(timer)
    }
  }, [intro])

  return (
    <>
      <div aria-hidden="true" className="container pointer-events-none fixed inset-x-0 top-0">
        <div ref={headerEdge} />
      </div>
      <M.div aria-hidden="true" style={{ opacity: shade }} className="pointer-events-none fixed inset-x-0 top-0 header-shade z-30 h-20" />
      <M.div style={{ x, y, scale }} className="fixed left-0 top-0 z-40 origin-top-left">
        <Link
          ref={name}
          to="/"
          aria-label="daisaqha. home"
          onClick={() => isHome && lenis?.scrollTo(0)}
          className={cn("block w-max", NAME_STYLE)}
        >
          <Name />
        </Link>
      </M.div>
    </>
  )
}
