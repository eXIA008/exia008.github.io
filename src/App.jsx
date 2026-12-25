import { lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion"
import { Sky } from "./components/Sky"
import { SmoothScroll } from "./components/SmoothScroll"
import { Wordmark } from "./components/Wordmark"
import { Home } from "./pages/Home"

const NotFound = lazy(() => import("./pages/NotFound").then((m) => ({ default: m.NotFound })))
const Project = lazy(() => import("./pages/Project").then((m) => ({ default: m.Project })))

function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Sky />
        <BrowserRouter>
          <SmoothScroll />
          <Wordmark />
          <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              <Route index element={<Home />} />
              <Route path="/projects" element={<Project />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </MotionConfig>
    </LazyMotion>
  )
}

export default App
