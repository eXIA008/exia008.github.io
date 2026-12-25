import { projects } from "../data/projects"
import { cn } from "../lib/utils"
import { ProjectLinks } from "./ProjectLinks"
import { Reveal } from "./Reveal"
import { TelescopeImage } from "./TelescopeImage"

const SPANS = ["md:col-span-7", "md:col-span-5", "md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7", "md:col-span-5", "md:col-span-7"]

const newestFirst = [...projects].reverse()

export const ProjectsCard = () => (
  <div className="container pb-20 pt-12 md:pb-28 md:pt-20">
    <h1 className="text-[2.75rem] font-medium leading-[1.04] tracking-[-0.01em] md:text-7xl">My projects</h1>
    <p className="mt-4 max-w-[36rem] text-lg text-soft">
      Newest first. Move over a screenshot to see its stack.
    </p>

    <ul className="mt-12 grid gap-x-8 gap-y-14 md:mt-16 md:grid-cols-12">
      {newestFirst.map((project, i) => (
        <li key={project.id} className={SPANS[i] ?? "md:col-span-12"}>
          <Reveal>
            <TelescopeImage
              project={project}
              sizes={SPANS[i] ? "(width >= 768px) 58vw, 100vw" : "100vw"}
              className={cn("aspect-[16/10] md:aspect-auto", SPANS[i] ? "md:h-[26rem]" : "md:h-[36rem]")}
            />
          </Reveal>
          <Reveal className="mt-5">
            <h2 className="text-2xl font-medium leading-8">{project.title}</h2>
            <p className="mt-1 max-w-[36rem] text-base text-soft">{project.desc}</p>
            <p className="mt-2 text-sm text-muted-foreground">{project.stack.join(", ")}</p>
            <ProjectLinks project={project} />
          </Reveal>
        </li>
      ))}
    </ul>
  </div>
)
