import { useEffect, useRef } from "react"
import { animate, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"
import * as M from "framer-motion/m"
import { cn } from "../lib/utils"

const FOLLOW = { stiffness: 600, damping: 50 }
const STACK_SPOTS = [
  "left-[8%] top-[10%]",
  "left-[60%] top-[30%]",
  "left-[24%] top-[42%]",
  "left-[52%] top-[62%]",
  "left-[10%] top-[78%]",
]

const lensRadius = (box) => Math.min(130, box.offsetWidth * 0.24)

export const TelescopeImage = ({ project, resting = false, full = false, sizes, className }) => {
  const box = useRef(null)
  const lens = useRef(130)
  const isOpen = useRef(false)
  const reduced = useReducedMotion()
  const x = useSpring(0, FOLLOW)
  const y = useSpring(0, FOLLOW)
  const radius = useMotionValue(0)
  const clipPath = useMotionTemplate`circle(${radius}px at ${x}px ${y}px)`
  const ringScale = useTransform(() => Math.min(radius.get() / lens.current, 1))
  const ringOpacity = useTransform(() => (radius.get() > lens.current * 1.05 ? 0 : 1))

  const resize = (to) => animate(radius, to, { duration: reduced ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] })

  const moveOver = (e) => {
    const opening = !resting && !isOpen.current
    follow(e, opening)
    if (opening) {
      isOpen.current = true
      resize(lens.current)
    }
  }

  const close = () => {
    if (resting) return
    isOpen.current = false
    resize(0)
  }

  useEffect(() => {
    const el = box.current
    const place = () => {
      lens.current = lensRadius(el)
      x.jump(el.offsetWidth * 0.7)
      y.jump(el.offsetHeight * 0.34)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(el)
    return () => observer.disconnect()
  }, [x, y])

  useEffect(() => {
    if (!resting) return
    const el = box.current
    const to = full ? Math.hypot(el.offsetWidth, el.offsetHeight) : lensRadius(el)
    const run = animate(radius, to, { duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] })
    return () => run.stop()
  }, [full, resting, reduced, radius])

  const follow = (e, jump) => {
    const rect = box.current.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    if (jump || reduced) {
      x.jump(px)
      y.jump(py)
    } else {
      x.set(px)
      y.set(py)
    }
  }

  const image = {
    src: project.image,
    srcSet: project.srcSet,
    sizes,
    width: project.width,
    height: project.height,
    loading: "lazy",
    decoding: "async",
    draggable: false,
  }

  return (
    <div
      ref={box}
      onPointerDown={moveOver}
      onPointerMove={moveOver}
      onPointerLeave={close}
      className={cn("relative touch-pan-y select-none overflow-hidden rounded-md bg-night", className)}
    >
      <img {...image} alt={`Screenshot of ${project.title}`} className="size-full object-cover object-left-top" />

      <M.div aria-hidden="true" style={{ clipPath }} className="deep-field absolute inset-0 text-starlight">
        <img {...image} alt="" className={cn("size-full object-cover object-left-top opacity-60 mix-blend-screen", project.darkShot ? "scope-dark" : "scope")} />
        {project.stack.map((name, i) => (
          <span key={name} className={cn("absolute whitespace-nowrap text-[clamp(1.125rem,2.6vw,2.25rem)] font-semibold leading-none [text-shadow:0_0_14px_var(--color-night)]", STACK_SPOTS[i])}>
            {name}
          </span>
        ))}
      </M.div>

      <M.div
        aria-hidden="true"
        style={{ x, y, scale: ringScale, opacity: ringOpacity }}
        className="pointer-events-none absolute left-0 top-0 aspect-square w-[min(48%,260px)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-lamp"
      />
    </div>
  )
}
