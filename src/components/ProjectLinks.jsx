export const ProjectLinks = ({ project }) => (
  <p className="flex flex-wrap gap-x-6">
    {project.url_github !== "#" && (
      <a href={project.url_github} target="_blank" rel="noreferrer" aria-label={`Source of ${project.title}`} className="link inline-flex h-11 items-center">
        View source
      </a>
    )}
    {project.url_demo !== "#" && project.id !== 4 && (
      <a href={project.url_demo} target="_blank" rel="noreferrer" aria-label={`Live demo of ${project.title}`} className="link inline-flex h-11 items-center">
        Live demo
      </a>
    )}
    {project.id === 4 && <span className="inline-flex h-11 items-center text-muted-foreground">You're here</span>}
  </p>
)
