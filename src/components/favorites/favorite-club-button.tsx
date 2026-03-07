"use client";

import { FavoriteButton } from "@/components/favorites/favorite-button";
import { useFavorites } from "@/lib/favorites/selectors";
import { toggleFavoriteClub } from "@/lib/favorites/store";
import type { TeamSummary } from "@/lib/football/types";

export function FavoriteClubButton({
  team,
  competitionCode,
  className,
}: {
  team: TeamSummary;
  competitionCode?: string | null;
  className?: string;
}) {
  const { hydrated, snapshot } = useFavorites();
  const isFavorite = Object.values(snapshot.clubs).some((club) => {
    if (team.sportsrcTeamId && club.sportsrcTeamId && team.sportsrcTeamId === club.sportsrcTeamId) {
      return true;
    }

    return team.canonicalClubKey === club.canonicalClubKey;
  });

  return (
    <FavoriteButton
      active={isFavorite}
      hydrated={hydrated}
      label={`${isFavorite ? "Remove" : "Add"} ${team.name} ${isFavorite ? "from" : "to"} favorites`}
      onToggle={() => toggleFavoriteClub(team, { competitionCode })}
      className={className}
    />
  );
}
