"use client";

import Link from "next/link";

import { FavoriteCompetitionButton } from "@/components/favorites/favorite-competition-button";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { sortCompetitionsWithFavoritesFirst } from "@/lib/favorites/matching";
import { useFavorites } from "@/lib/favorites/selectors";
import type { LeagueSummary } from "@/lib/football/types";

export function CompetitionChipRow({
  leagues,
}: {
  leagues: LeagueSummary[];
}) {
  const { snapshot } = useFavorites();
  const sortedLeagues = sortCompetitionsWithFavoritesFirst(leagues, snapshot);

  return (
    <div className="flex flex-wrap gap-2">
      {sortedLeagues.map((league) => (
        <div
          key={league.code}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] pl-1 pr-4 shadow-[var(--soft-shadow)]"
        >
          <FavoriteCompetitionButton
            league={league}
            className="h-9 w-9 border-transparent bg-transparent text-[var(--muted)] hover:bg-[var(--surface-muted)]"
          />
          <Link
            href={`/football/league/${league.code}`}
            className="inline-flex min-h-11 items-center gap-2 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted-ink)] hover:text-[var(--accent-fg)]"
          >
            <EntityAvatar
              name={league.name}
              imageUrl={league.emblemUrl}
              size="sm"
            />
            {league.name}
          </Link>
        </div>
      ))}
    </div>
  );
}

