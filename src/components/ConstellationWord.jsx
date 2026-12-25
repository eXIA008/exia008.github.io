import { useEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"
import { useIsLight } from "../hooks/use-is-light"
import { createConstellationWord } from "../lib/constellation-word"

const FRAME = 1000 / 24

const readColors = (el) => {
  const styles = getComputedStyle(el)
  const read = (name) => styles.getPropertyValue(name)
  return { grid: read("--line"), sky: read("--orbit"), line: read("--accent"), star: read("--foreground") }
}

export const ConstellationWord = ({ word }) => {
  const ref = useRef(null)
  const time = useRef(0)
  const isLight = useIsLight()
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const { resize, draw, finished } = createConstellationWord(canvas, word)
    const colors = readColors(canvas)
    let raf = 0
    let previous = 0

    const paint = () => draw(reduced ? finished : time.current, colors)
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (now - previous < FRAME - 2) return
      time.current += Math.min(now - previous, 100) / 1000
      previous = now
      paint()
    }

    const sizes = new ResizeObserver(() => {
      resize()
      paint()
    })
    sizes.observe(canvas)

    const visibility = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf)
        if (!entry.isIntersecting || reduced) return
        previous = performance.now()
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.25 },
    )
    visibility.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      sizes.disconnect()
      visibility.disconnect()
    }
  }, [word, isLight, reduced])

  return <canvas ref={ref} aria-hidden="true" className="block h-[clamp(9rem,34vw,26rem)] w-full" />
}
