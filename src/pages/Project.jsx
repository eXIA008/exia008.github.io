import { useEffect } from "react"
import { Footer } from "../components/Footer"
import { Navbar } from "../components/Navbar"
import { ProjectsCard } from "../components/ProjectsCard"

export const Project = () => {
  useEffect(() => {
    document.title = "Projects - daisaqha."
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <ProjectsCard />
      </main>
      <Footer />
    </>
  )
}
