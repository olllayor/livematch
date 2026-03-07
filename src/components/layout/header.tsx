"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-sm font-black uppercase tracking-[0.1em] text-[var(--signal)] shadow-[var(--soft-shadow)]">
            LM
          </span>
          <span className="flex flex-col">
            <span className="font-display text-lg text-[var(--paper)]">
              LiveMatch Relay
            </span>
            <span className="text-[11px] tracking-[0.04em] text-[var(--muted)]">
              Football Stream Desk
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm text-[var(--muted)] md:flex">
          <Link href="/football" className="rounded-full px-3 py-2 hover:bg-[var(--surface)] hover:text-[var(--paper)]">
            Home
          </Link>
          <Link
            href="/football/live"
            className="rounded-full px-3 py-2 hover:bg-[var(--surface)] hover:text-[var(--paper)]"
          >
            Live
          </Link>
          <a href="#league-index" className="rounded-full px-3 py-2 hover:bg-[var(--surface)] hover:text-[var(--paper)]">
            Leagues
          </a>
          <a href="#editorial-rail" className="rounded-full px-3 py-2 hover:bg-[var(--surface)] hover:text-[var(--paper)]">
            Matchday Rail
          </a>
        </nav>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-site-nav"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--paper)] md:hidden"
        >
          <span className="sr-only">
            {menuOpen ? "Close navigation" : "Open navigation"}
          </span>
          <span aria-hidden="true" className="text-lg leading-none">
            {menuOpen ? "×" : "☰"}
          </span>
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] md:hidden">
          <nav
            id="mobile-site-nav"
            className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6"
          >
            <Link
              href="/football"
              onClick={() => setMenuOpen(false)}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-[var(--paper)] hover:bg-[var(--surface-muted)]"
            >
              Home
            </Link>
            <Link
              href="/football/live"
              onClick={() => setMenuOpen(false)}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-[var(--paper)] hover:bg-[var(--surface-muted)]"
            >
              Live
            </Link>
            <a
              href="#league-index"
              onClick={() => setMenuOpen(false)}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-[var(--paper)] hover:bg-[var(--surface-muted)]"
            >
              Leagues
            </a>
            <a
              href="#editorial-rail"
              onClick={() => setMenuOpen(false)}
              className="rounded-2xl px-4 py-3 text-sm font-medium text-[var(--paper)] hover:bg-[var(--surface-muted)]"
            >
              Matchday Rail
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
