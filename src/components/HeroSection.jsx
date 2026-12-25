import { RESUME_URL } from "../data/contact"
import { Orbit } from "./Orbit"
import { WordmarkSlot } from "./Wordmark"

export const HeroSection = () => (
  <section id="hero" className="container grid max-sm:overflow-x-clip items-center gap-12 py-10 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_1.25fr] lg:gap-8">
    <div>
      <h1 className="text-4xl font-medium leading-[1.08] tracking-[-0.01em] sm:text-5xl lg:text-4xl xl:text-5xl">
        <span className="block text-muted-foreground">Haloo, I'm</span>{" "}
        <WordmarkSlot />{" "}
        <span className="block max-w-[30rem] text-2xl leading-snug text-primary sm:text-3xl sm:leading-snug">
          Full-stack developer & AI enthusiast
        </span>
      </h1>
      <p className="mt-6 max-w-[34rem] text-lg text-soft sm:text-xl sm:leading-8">
        I enjoy building web apps from the interface down to the database, and teaching models to
        learn from data. My usual tools are React, Laravel and Python.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <a href="#featured-projects" className="btn-solid">See my projects</a>
        <a href={RESUME_URL} target="_blank" rel="noreferrer" className="btn-line">Read my resume</a>
      </div>
    </div>
    <Orbit />
  </section>
)
