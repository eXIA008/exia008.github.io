import { useEffect } from "react"
import { Footer } from "../components/Footer"
import { Navbar } from "../components/Navbar"
import { NotFoundSection } from "../components/NotFoundSection"

export const NotFound = () => {
  useEffect(() => {
    document.title = "Not Found - daisaqha."
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <NotFoundSection />
      </main>
      <Footer />
    </>
  )
}
