import { Link, useNavigate } from "react-router-dom"

export const NotFoundSection = () => {
  const navigate = useNavigate()

  return (
    <section className="container relative flex min-h-[calc(100svh-4rem)] flex-col justify-between gap-16 py-12 md:py-20">
      <div>
        <h1 className="max-w-[12ch] text-[2.75rem] font-medium leading-[1.04] tracking-[-0.01em] md:text-7xl">There is nothing out here</h1>
        <p className="mt-6 max-w-[30rem] text-lg text-soft">There is no page at this address. The link may be old or mistyped.</p>
        <button type="button" onClick={() => navigate(-1)} className="btn-solid mt-10">Go back</button>
      </div>
      <Link to="/" className="group flex min-h-11 items-center gap-4 self-end md:mr-[12%]">
        <span className="size-2 rounded-full bg-[#6fa8ff] transition-transform duration-150 group-hover:scale-150" />
        <span className="border-b border-foreground/40 pb-1 transition-colors duration-150 group-hover:text-primary">Home is over there</span>
      </Link>
    </section>
  )
}
