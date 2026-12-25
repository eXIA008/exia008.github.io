import { useEffect, useLayoutEffect, useRef } from "react"
import { cancelFrame, frame } from "framer-motion"
import { ReactLenis } from "lenis/react"
import { useLocation } from "react-router-dom"
import "lenis/dist/lenis.css"

const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

const OPTIONS = {
  autoRaf: false,
  anchors: { duration: 1.2, easing: easeInOut },
}

export const SmoothScroll = () => {
  const ref = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const update = ({ timestamp }) => ref.current?.lenis?.raf(timestamp)
    frame.update(update, true)
    return () => cancelFrame(update)
  }, [])

  useLayoutEffect(() => {
    ref.current?.lenis?.reset()
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  return <ReactLenis root ref={ref} options={OPTIONS} />
}
