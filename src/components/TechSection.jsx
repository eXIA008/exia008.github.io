import { useEffect, useRef, useState } from "react"
import { useInView } from "framer-motion"
import * as M from "framer-motion/m"
import constellations from "../data/constellations.json"
import { SKILLS, TECHS } from "../data/skillsTech"
import { cn } from "../lib/utils"
import { Reveal } from "./Reveal"
import { TechIcon } from "./TechIcon"

const scaleOf = ({ w, h }) => `min(${74 / w}cqw, var(--shape-height) / ${h})`

const scattered = ({ x, y }) => `translate(calc(${x}cqw - 50%), calc(${y}cqh - 50%))`

const onStar = (shape, [x, y]) =>
  `translate(calc(50cqw + ${x} * ${scaleOf(shape)} - 50%), calc(var(--shape-middle) + ${y} * ${scaleOf(shape)} - var(--icon-middle)))`

const toPath = (lines) => lines.map((points) => `M${points.map((point) => point.join(" ")).join("L")}`).join("")

const Constellation = ({ shape }) => (
  <>
    <svg
      viewBox="-0.5 -0.5 1 1"
      aria-hidden="true"
      fill="none"
      style={{ width: scaleOf(shape), height: scaleOf(shape), top: "var(--shape-middle)" }}
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible"
    >
      <M.path
        d={toPath(shape.lines)}
        stroke="var(--accent)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.35 }}
      />
      <M.g fill="var(--accent)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
        {shape.lines.flat().map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="0.006" />
        ))}
      </M.g>
    </svg>
    <p className="absolute right-0 top-0 text-sm text-muted-foreground">{shape.name}</p>
  </>
)

export const TechSection = () => {
  const field = useRef(null)
  const [skill, setSkill] = useState()
  const [tool, setTool] = useState(null)
  const isInView = useInView(field, { once: true, amount: 0.4 })
  const shape = skill && constellations[skill]

  useEffect(() => {
    if (!isInView) return
    const timer = setTimeout(() => setSkill((current) => (current === undefined ? "Backend" : current)), 700)
    return () => clearTimeout(timer)
  }, [isInView])

  const pickSkill = (next) => {
    setTool(null)
    setSkill(next)
  }

  const onPick = (action, value) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && action(value),
    onFocus: () => action(value),
    onClick: () => action(value),
  })

  return (
    <section id="toolkit">
      <div className="container py-20 md:py-28">
        <Reveal>
          <h2 className="text-4xl font-medium leading-tight tracking-[-0.01em] md:text-5xl">Current tools and skills</h2>
        </Reveal>
        <Reveal>
          <p className="mt-4 max-w-[36rem] text-soft">
            Pick a skill and its tools form a constellation. Pick a tool to see where I use it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[19rem_1fr] lg:gap-28">
          <ul className="flex flex-wrap gap-x-5 lg:flex-col lg:justify-between">
            {[null, ...SKILLS].map((entry) => {
              const label = entry?.label ?? null
              const lit = tool ? entry?.related.includes(tool) : label === (skill ?? null)
              return (
                <Reveal as="li" key={label} className="translate-none!">
                  <button
                    type="button"
                    data-skill={label ?? "all"}
                    aria-pressed={label === (skill ?? null)}
                    {...onPick(pickSkill, label)}
                    className={cn(
                      "h-11 text-left text-lg underline decoration-2 underline-offset-6 transition-colors duration-150 lg:w-full lg:text-xl",
                      lit ? "text-foreground decoration-primary" : "text-muted-foreground decoration-transparent",
                    )}
                  >
                    {label ?? "All tools"}
                  </button>
                </Reveal>
              )
            })}
          </ul>

          <div ref={field} className="@container-[size] relative h-[50rem] [--icon-middle:26px] [--shape-height:60cqh] [--shape-middle:35cqh] lg:h-[46rem] lg:[--icon-middle:30px] lg:[--shape-height:80cqh] lg:[--shape-middle:50cqh]">
            {shape && <Constellation key={skill} shape={shape} />}
            <ul>
              {TECHS.map(({ name, label, x, y }) => {
                const star = shape?.tools[name]
                const isHidden = shape && !star
                return (
                  <li
                    key={name}
                    style={{ transform: star ? onStar(shape, star) : scattered({ x, y }) }}
                    className={cn(
                      "absolute left-0 top-0 w-max transition-[transform,opacity,visibility] duration-700 ease-out",
                      isHidden && "invisible opacity-0",
                    )}
                  >
                    <Reveal className={cn("translate-none!", shape && "opacity-100!")}>
                      <button
                        type="button"
                        data-tech={name}
                        aria-pressed={tool === name}
                        {...onPick(setTool, name)}
                        onPointerLeave={(e) => e.pointerType === "mouse" && setTool(null)}
                        onBlur={() => setTool(null)}
                        className={cn(
                          "flex min-w-11 flex-col items-center text-xs leading-4 transition-colors duration-150 sm:text-sm sm:leading-5",
                          tool === name ? "text-primary" : "text-foreground",
                        )}
                      >
                        <span className="rounded-full bg-background p-1.5">
                          <TechIcon
                            name={name}
                            className={cn("size-10 object-contain lg:size-12", name === "flask" && "[:root:not(.light)_&]:invert")}
                          />
                        </span>
                        <span className="rounded bg-background px-1">{label}</span>
                      </button>
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
