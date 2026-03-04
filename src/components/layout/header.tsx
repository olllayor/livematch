import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[rgba(11,16,16,0.8)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--signal)] text-sm font-black uppercase tracking-[0.25em] text-[var(--ink)]">
            LM
          </span>
          <span className="flex flex-col">
            <span className="font-display text-lg uppercase tracking-[0.12em] text-[var(--paper)]">
              LiveMatch Relay
            </span>
            <span className="text-[10px] uppercase tracking-[0.35em] text-[var(--muted)]">
              Football Stream Desk
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm uppercase tracking-[0.18em] text-[var(--muted)] md:flex">
          <Link href="/football" className="transition hover:text-[var(--paper)]">
            Home
          </Link>
          <Link
            href="/football/live"
            className="transition hover:text-[var(--paper)]"
          >
            Live
          </Link>
          <a href="#league-index" className="transition hover:text-[var(--paper)]">
            Leagues
          </a>
          <a href="#editorial-rail" className="transition hover:text-[var(--paper)]">
            Matchday Rail
          </a>
        </nav>
      </div>
    </header>
  );
}
