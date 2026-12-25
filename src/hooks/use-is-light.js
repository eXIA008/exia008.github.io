import { useSyncExternalStore } from "react"

const root = document.documentElement

const subscribe = (onChange) => {
  const observer = new MutationObserver(onChange)
  observer.observe(root, { attributeFilter: ["class"] })
  return () => observer.disconnect()
}

export const useIsLight = () => useSyncExternalStore(subscribe, () => root.classList.contains("light"))
