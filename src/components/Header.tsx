import { Link, useSearchParams } from "react-router";
import icon from "../Icon.png";

function Header() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-4 flex flex-wrap items-center gap-x-8 gap-y-2 py-2 sm:mx-6 md:flex-nowrap lg:mx-12">
        <Link to="/" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[3px] font-header text-2xl font-bold tracking-tight text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <img src={icon} alt="" width="32" height="32" className="size-8 shrink-0 object-contain" />
          Insult Overflow
        </Link>
        <nav aria-label="Header navigation" className="max-w-full shrink-0">
          <ul className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
            {[["About", "/about"], ["Products", "/products"], ["Stack Internal", "/stack"]].map(([label, href]) => (
              <li key={href}>
                <Link to={href} className="inline-flex min-h-11 items-center rounded-[3px] px-3 hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <form action="/history" method="get" role="search" className="relative min-w-0 basis-full md:flex-1 md:basis-auto">
          <label htmlFor="question-search" className="sr-only">Search saved questions</label>
          <svg className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7" />
            <path d="m16 16 5 5" />
          </svg>
          <input key={query} id="question-search" name="q" type="search" defaultValue={query} placeholder="Search saved questions…" className="min-h-10 w-full rounded-[5px] border border-ink-subtle/40 bg-surface py-1.5 pr-3 pl-10 text-base text-ink placeholder:text-ink-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm" />
        </form>
      </div>
    </header>
  );
}

export default Header
