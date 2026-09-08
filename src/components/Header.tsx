function Header() {
  return (
    <header className="relative flex w-full flex-wrap items-center align-middle border-b border-border px-4 text-left text-ink-muted sm:px-36 sm:py-2.5">
      <p className="px-2 font-header text-lg font-bold tracking-tight text-ink-strong sm:text-2xl">
        Insult Overflow
      </p>
      <ol className="flex py-0.5 gap-1">
        <li className="px-3 py-1.5 text-xs">
            <a href="/about">
                <span>About</span>
            </a>
        </li>
        <li className="px-3 py-1.5 text-xs">
            <a href="/products">
                <span>Products</span>
            </a>
        </li>
        <li className="px-3 py-1.5 text-xs">
            <a href="/stack">
                <span>Stack</span>
            </a>
        </li>
      </ol>
    </header>
  )
}

export default Header
