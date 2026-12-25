import { useEffect, useRef } from "react"
import { useReducedMotion, useScroll, useTransform } from "framer-motion"
import * as M from "framer-motion/m"
import stars from "../assets/stars.json"
import { useIsLight } from "../hooks/use-is-light"

const HALF_WIDTH = 1000
const HALF_HEIGHT = 850

const starColor = (bv) => (bv < 2 ? "#cfdcff" : bv < 8 ? "#f6f4ee" : "#ffd9ad")

const paintSky = (canvas, isLight) => {
  const { clientWidth: width, clientHeight: height } = canvas
  const dpr = Math.min(window.devicePixelRatio, 2)
  canvas.width = width * dpr
  canvas.height = height * dpr
  const ctx = canvas.getContext("2d")
  ctx.scale(dpr, dpr)
  const scale = Math.max(width / HALF_WIDTH, height / HALF_HEIGHT) / 2

  for (let i = 0; i < stars.length; i += 4) {
    const x = width / 2 + stars[i] * scale
    const y = height / 2 + stars[i + 1] * scale
    const brightness = Math.max(0, 1 - stars[i + 2] / 65)
    ctx.globalAlpha = (0.35 + 0.6 * brightness) * (isLight ? 0.5 : 1)
    ctx.fillStyle = isLight ? "#16233a" : starColor(stars[i + 3])
    ctx.beginPath()
    ctx.arc(x, y, 0.55 + 2 * brightness ** 2, 0, Math.PI * 2)
    ctx.fill()
  }
}

export const Sky = () => {
  const ref = useRef(null)
  const isLight = useIsLight()
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "-28%"])

  useEffect(() => {
    const canvas = ref.current
    const observer = new ResizeObserver(() => paintSky(canvas, isLight))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [isLight])

  return <M.canvas ref={ref} aria-hidden="true" style={{ y }} className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[140lvh] w-full" />
}
