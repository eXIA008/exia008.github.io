import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { NavLink } from "react-router-dom"
import { cn } from "../lib/utils"
import { ThemeToggle } from "./ThemeToggle"

const PAGES = [
  { name: "Home", to: "/" },
  { name: "Projects", to: "/projects" },
]

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMenuOpen) return
    const onKeyDown = (e) => e.key === "Escape" && setIsMenuOpen(false)
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  const links = (
    <>
      {PAGES.map(({ name, to }) => (
        <NavLink
          key={to}
          to={to}
          end
          onClick={closeMenu}
          className={({ isActive }) => cn("bubble px-5", isActive && "border-foreground/60 text-foreground")}
        >
          {name}
        </NavLink>
      ))}
      <a href="#contact" onClick={closeMenu} className="bubble px-5">
        Contact
      </a>
    </>
  )

  return (
    <header className="pointer-events-none sticky top-0 z-50">
      <div className="container">
        <div className="relative flex h-16 items-center justify-end gap-1">
          <nav aria-label="Main" className="hidden gap-1 md:flex">{links}</nav>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className="bubble w-11 md:hidden"
          >
            {isMenuOpen ? <X size={18} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={18} strokeWidth={1.5} aria-hidden="true" />}
          </button>

          {isMenuOpen && (
            <nav id="mobile-menu" aria-label="Main" className="absolute right-0 top-full flex flex-col items-end gap-1 text-lg md:hidden">
              {links}
            </nav>
          )}
        </div>
      </div>
    </header>
  )
}
