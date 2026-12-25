import { useEffect } from "react"
import { Footer } from "../components/Footer"
import { Navbar } from "../components/Navbar"
import { HeroSection } from "../components/HeroSection"
import { ProjectSection } from "../components/ProjectSection"
import { TechSection } from "../components/TechSection"

export const Home = () => {
  useEffect(() => {
    document.title = "daisaqha."
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <TechSection />
        <ProjectSection />
      </main>
      <Footer />
    </>
  )
}
