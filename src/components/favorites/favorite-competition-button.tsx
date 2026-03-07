"use client";

import { FavoriteButton } from "@/components/favorites/favorite-button";
import { useFavorites } from "@/lib/favorites/selectors";
import { toggleFavoriteCompetition } from "@/lib/favorites/store";
import type { LeagueSummary } from "@/lib/football/types";

export function FavoriteCompetitionButton({
  league,
  className,
}: {
  league: LeagueSummary;
  className?: string;
}) {
  const { hydrated, snapshot } = useFavorites();
  const isFavorite = Boolean(snapshot.competitions[`competition:${league.code}`]);

  return (
    <FavoriteButton
      active={isFavorite}
      hydrated={hydrated}
      label={`${isFavorite ? "Remove" : "Add"} ${league.name} ${isFavorite ? "from" : "to"} favorites`}
      onToggle={() => toggleFavoriteCompetition(league)}
      className={className}
    />
  );
}
