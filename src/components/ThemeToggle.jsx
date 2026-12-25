import { Moon, Sun } from "lucide-react"
import { useState } from "react"

export const ThemeToggle = () => {
  const [isLight, setIsLight] = useState(() => document.documentElement.classList.contains("light"))

  const toggleTheme = () => {
    const next = !isLight
    document.documentElement.classList.toggle("light", next)
    localStorage.setItem("theme", next ? "light" : "dark")
    setIsLight(next)
  }

  const Icon = isLight ? Moon : Sun

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      className="bubble w-11"
    >
      <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
    </button>
  )
}
