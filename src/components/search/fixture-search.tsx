"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { EnrichedMatchCard } from "@/lib/football/types";

export function FixtureSearch({ fixtures }: { fixtures: EnrichedMatchCard[] }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();

    if (!needle) {
      return fixtures.slice(0, 6);
    }

    return fixtures
      .filter((fixture) =>
        [fixture.teams.home.name, fixture.teams.away.name, fixture.title]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
      .slice(0, 6);
  }, [fixtures, query]);

  return (
    <section className="rounded-[2rem] border border-white/10 bg-[rgba(249,242,228,0.05)] p-5">
      <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
        Local fixture search
      </p>
      <h2 className="mt-2 font-display text-3xl text-[var(--paper)]">
        Find the next match page fast
      </h2>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search club or fixture"
        className="mt-4 w-full rounded-full border border-white/12 bg-black/10 px-4 py-3 text-sm text-[var(--paper)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--signal)]"
      />
      <div className="mt-4 space-y-2">
        {results.map((fixture) => (
          <Link
            key={fixture.matchId}
            href={`/football/match/${fixture.matchId}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 px-4 py-3 transition hover:border-[var(--signal)]"
          >
            <span className="font-medium text-[var(--paper)]">{fixture.title}</span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">
              {fixture.status}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
