import { useEffect, useRef } from "react"
import { cn } from "../lib/utils"

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue
    target.dataset.shown = ""
    observer.unobserve(target)
  }
})

export const Reveal = ({ as = "div", children, className }) => {
  const Tag = as
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    observer.observe(el)
    return () => observer.unobserve(el)
  }, [])

  return (
    <Tag ref={ref} className={cn("reveal", className)}>
      {children}
    </Tag>
  )
}
