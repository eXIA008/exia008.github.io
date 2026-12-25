import { useState } from "react"
import { Link } from "react-router-dom"
import { projects } from "../data/projects"
import { cn } from "../lib/utils"
import { ProjectLinks } from "./ProjectLinks"
import { Reveal } from "./Reveal"
import { TelescopeImage } from "./TelescopeImage"

const latest = [...projects].reverse().slice(0, 4)

export const ProjectSection = () => {
  const [selected, setSelected] = useState(latest[0])
  const [isFull, setIsFull] = useState(false)

  return (
    <section id="featured-projects">
      <div className="container py-20 md:py-28">
        <Reveal>
          <h2 className="text-4xl font-medium leading-tight tracking-[-0.01em] md:text-5xl">Latest projects</h2>
        </Reveal>
        <Reveal>
          <p className="mt-4 max-w-[36rem] text-soft">
            Point the telescope at a screenshot to see what the project is made of.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[2.1fr_1fr] lg:gap-14">
          <Reveal>
            <TelescopeImage
              key={selected.id}
              project={selected}
              resting
              full={isFull}
              sizes="(width >= 1024px) 820px, 100vw"
              className="aspect-[16/10] cursor-crosshair"
            />
            <button
              type="button"
              aria-pressed={isFull}
              onClick={() => setIsFull((full) => !full)}
              className="link mt-2 h-11 text-base"
            >
              {isFull ? "Back to the telescope" : "Show the whole stack"}
            </button>
          </Reveal>

          <div className="flex flex-col">
            <ul>
              {latest.map((project) => {
                const isSelected = project.id === selected.id
                return (
                  <Reveal as="li" key={project.id} className="border-b first:border-t">
                    <button
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() => setSelected(project)}
                      className={cn(
                        "w-full py-4 text-left text-xl font-medium leading-7 transition-colors duration-150",
                        isSelected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {project.title}
                    </button>
                    {isSelected && (
                      <div className="pb-3 text-base">
                        <p className="text-soft">{project.desc}</p>
                        <p className="mt-3 text-sm text-muted-foreground">{project.stack.join(", ")}</p>
                        <ProjectLinks project={project} />
                      </div>
                    )}
                  </Reveal>
                )
              })}
            </ul>
            <Reveal className="mt-8 self-start">
              <Link to="/projects" className="btn-line">See all {projects.length} projects</Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
