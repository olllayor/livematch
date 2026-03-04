"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { SurfaceCard } from "@/components/ui/surface-card";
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
    <SurfaceCard className="space-y-4">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
        Local fixture search
      </p>
      <h2 className="text-2xl font-semibold text-[var(--paper)]">
        Find the next match page fast
      </h2>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search club or fixture"
        className="min-h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-sm text-[var(--paper)] placeholder:text-[var(--muted)]"
      />
      <div className="space-y-2">
        {results.map((fixture) => (
          <Link
            key={fixture.matchId}
            href={`/football/match/${fixture.matchId}`}
            className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 hover:border-[var(--accent-border)]"
          >
            <span className="flex items-center gap-2">
              <EntityAvatar
                name={fixture.teams.home.name}
                imageUrl={fixture.teams.home.badgeUrl}
                size="sm"
              />
              <EntityAvatar
                name={fixture.teams.away.name}
                imageUrl={fixture.teams.away.badgeUrl}
                size="sm"
              />
              <span className="font-medium text-[var(--paper)]">{fixture.title}</span>
            </span>
            <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {fixture.status.toLowerCase()}
            </span>
          </Link>
        ))}
      </div>
    </SurfaceCard>
  );
}
