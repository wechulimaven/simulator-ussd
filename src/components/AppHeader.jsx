const AppHeader = ({ navigateTo, current }) => (
  <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
      <button
        onClick={() => navigateTo('home')}
        className="flex items-center gap-2 text-[15px] font-semibold tracking-tight"
      >
        <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-xs font-semibold text-white">F</span>
        Fathom
      </button>
      <nav className="flex items-center gap-2 text-sm">
        <button
          onClick={() => navigateTo('documentation')}
          className={`rounded-lg px-3 py-1.5 ${current === 'documentation' ? 'bg-canvas font-medium' : 'text-zinc-600 hover:text-ink'}`}
        >
          API
        </button>
        {current !== 'emulator' && (
          <button
            onClick={() => navigateTo('emulator')}
            className="rounded-lg bg-ink px-3.5 py-1.5 font-medium text-white hover:bg-black"
          >
            Start testing
          </button>
        )}
      </nav>
    </div>
  </header>
);

export default AppHeader;
