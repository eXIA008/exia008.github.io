import { useEffect } from "react"
import { animate, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion"
import * as M from "framer-motion/m"
import { LINKS } from "../data/contact"
import { cn } from "../lib/utils"
import { Globe } from "./Globe"

const RX = 47
const RY = 25
const TILT = (-16 * Math.PI) / 180
const RAD = Math.PI / 180

const SATELLITES = [
  { ...LINKS.resume, angle: -34, above: true },
  { ...LINKS.email, angle: 30, shift: "sm:translate-x-4" },
  { ...LINKS.github, angle: 146 },
  { ...LINKS.linkedin, angle: 212, above: true, shift: "-translate-x-1.5 sm:-translate-x-4" },
]

const onOrbit = (degrees) => {
  const x = RX * Math.cos(degrees * RAD)
  const y = RY * Math.sin(degrees * RAD)
  return {
    x: x * Math.cos(TILT) - y * Math.sin(TILT),
    y: x * Math.sin(TILT) + y * Math.cos(TILT),
  }
}

const point = (degrees) => {
  const { x, y } = onOrbit(degrees)
  return `${50 + x} ${50 + y}`
}

const arc = (from, to) => `M${point(from)}A${RX} ${RY} ${TILT / RAD} 0 1 ${point(to)}`

const Path = ({ d, overGlobe }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" className="pointer-events-none absolute inset-0 size-full overflow-visible">
    <path d={d} stroke="var(--orbit)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    {overGlobe && (
      <>
        <clipPath id="globe-disc">
          <circle cx="50" cy="50" r="35" />
        </clipPath>
        <path d={d} clipPath="url(#globe-disc)" stroke="var(--color-starlight)" strokeOpacity="0.6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </>
    )}
  </svg>
)

const Satellite = ({ label, href, angle, above, shift, swing }) => {
  const transform = useTransform(swing, (behind) => {
    const { x, y } = onOrbit(angle - behind)
    return `translate(${x}cqw, ${y}cqw)`
  })

  return (
    <M.li style={{ transform }} className="absolute left-1/2 top-1/2">
      <a
        href={href}
        target={href.startsWith("mailto:") ? undefined : "_blank"}
        rel="noreferrer"
        className={cn(
          "group absolute left-0 flex w-max min-w-11 -translate-x-1/2 flex-col items-center px-2 text-center",
          above ? "-bottom-3 flex-col-reverse" : "-top-3",
        )}
      >
        <span className="grid size-6 shrink-0 place-items-center">
          <span className="size-3 rounded-full bg-foreground ring-4 ring-background transition-colors duration-150 group-hover:bg-primary" />
        </span>
        <span className={cn("bg-background px-0.5 text-sm font-medium leading-6 transition-colors duration-150 group-hover:text-primary sm:text-base", shift)}>
          {label}
        </span>
      </a>
    </M.li>
  )
}

export const Orbit = () => {
  const reduced = useReducedMotion()
  const swing = useMotionValue(reduced ? 0 : 14)
  const { scrollY } = useScroll()
  const sink = useTransform(scrollY, [0, 900], [0, reduced ? 0 : 70])

  useEffect(() => {
    const run = animate(swing, 0, { duration: reduced ? 0 : 1.6, ease: [0.22, 1, 0.36, 1] })
    return () => run.stop()
  }, [swing, reduced])

  return (
    <M.div style={{ y: sink }} className="@container relative mx-auto aspect-square w-full max-w-[46rem]">
      <Path d={arc(180, 360)} />
      <div className="absolute inset-[15%]">
        <Globe />
      </div>
      <Path d={arc(0, 180)} overGlobe />
      <ul>
        {SATELLITES.map((satellite) => (
          <Satellite key={satellite.label} {...satellite} swing={swing} />
        ))}
      </ul>
    </M.div>
  )
}
