function Header() {
  return (
    <header className="relative w-full align-middle items-center flex flex-wrap border-b border-slate-300 px-4 text-left text-slate-600 sm:px-36 sm:py-2.5">
      <p className="font-heading text-lg font-bold tracking-tight text-slate-950 px-2 sm:text-2xl">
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
