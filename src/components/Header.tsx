function Header() {
  return (
    <header className="relative flex w-full flex-wrap items-center align-middle border-b border-border text-left text-ink-muted">
      <div className="flex m-auto">
        <a href="/" className="hover:bg-gray-100 py-2.5 rounded-sm">
          <p className="px-2 font-header text-lg font-bold tracking-tight text-ink-strong sm:text-2xl">
            Insult Overflow
          </p>
        </a>
        <ol className="flex m-auto gap-1 ">
          <li className="px-3 py-1.5 text-xs hover:bg-gray-100 rounded-3xl">
              <a href="/about">
                  <span>About</span>
              </a>
          </li>
          <li className="px-3 py-1.5 text-xs hover:bg-gray-100 rounded-3xl">
              <a href="/products">
                  <span>Products</span>
              </a>
          </li>
          <li className="px-3 py-1.5 text-xs hover:bg-gray-100 rounded-3xl">
              <a href="/stack">
                  <span>Stack</span>
              </a>
          </li>
        </ol>
      </div>
    </header>
  )
}

export default Header
