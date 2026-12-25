import { EMAIL, LINKS } from "../data/contact"
import { ConstellationWord } from "./ConstellationWord"
import { Reveal } from "./Reveal"

const PROFILES = [LINKS.github, LINKS.linkedin, LINKS.instagram, LINKS.resume]

export const Footer = () => (
  <footer id="contact">
    <div className="container pb-8 pt-20 md:pt-28">
      <Reveal>
        <h2 className="text-lg text-soft">Write to me</h2>
      </Reveal>
      <Reveal>
        <a
          href={LINKS.email.href}
          className="mt-2 inline-flex min-h-11 items-center text-[clamp(1.75rem,7.2vw,5.5rem)] font-medium leading-tight tracking-[-0.01em] transition-colors duration-150 hover:text-primary"
        >
          {EMAIL}
        </a>
      </Reveal>

      <Reveal className="mt-16 flex flex-col gap-6 text-base md:mt-24 md:flex-row md:items-center md:justify-between">
        <ul className="-my-2 flex flex-wrap gap-x-8">
          {PROFILES.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" className="flex h-11 items-center text-soft transition-colors duration-150 hover:text-primary">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Daisaq Hadya Albar
        </p>
        <a
          href="#top"
          className="flex h-11 items-center self-start text-soft transition-colors duration-150 hover:text-primary md:self-auto"
        >
          Back to top
        </a>
      </Reveal>
    </div>
    <ConstellationWord word="daisaqha" />
  </footer>
)
