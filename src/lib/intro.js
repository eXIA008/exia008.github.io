const root = document.documentElement

export const playsIntro =
  window.location.pathname === "/" && !window.location.hash && !window.matchMedia("(prefers-reduced-motion: reduce)").matches

if (playsIntro) root.dataset.intro = ""

export const isIntroRunning = () => "intro" in root.dataset

export const revealPage = () => delete root.dataset.intro
