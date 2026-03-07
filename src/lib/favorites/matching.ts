import type { EnrichedMatchCard, LeagueScoreItem, LeagueSummary } from "@/lib/football/types";
import type { FavoritesSnapshot } from "@/lib/favorites/types";

export function matchFixtureAgainstFavorites(
  fixture: EnrichedMatchCard,
  favorites: FavoritesSnapshot,
) {
  if (fixture.league && favorites.competitions[`competition:${fixture.league.code}`]) {
    return true;
  }

  return [fixture.teams.home, fixture.teams.away].some((team) =>
    Object.values(favorites.clubs).some((club) => {
      if (team.sportsrcTeamId && club.sportsrcTeamId && team.sportsrcTeamId === club.sportsrcTeamId) {
        return true;
      }

      return team.canonicalClubKey === club.canonicalClubKey;
    }),
  );
}

export function matchLeagueScoreItemAgainstFavorites(
  item: LeagueScoreItem,
  favorites: FavoritesSnapshot,
) {
  if (favorites.competitions[`competition:${item.league.code}`]) {
    return true;
  }

  return [item.homeTeam, item.awayTeam].some((team) =>
    Object.values(favorites.clubs).some((club) => {
      if (team.sportsrcTeamId && club.sportsrcTeamId && team.sportsrcTeamId === club.sportsrcTeamId) {
        return true;
      }

      return team.canonicalClubKey === club.canonicalClubKey;
    }),
  );
}

export function sortCompetitionsWithFavoritesFirst(
  leagues: LeagueSummary[],
  favorites: FavoritesSnapshot,
) {
  return [...leagues].sort((left, right) => {
    const leftFavorited = Number(Boolean(favorites.competitions[`competition:${left.code}`]));
    const rightFavorited = Number(Boolean(favorites.competitions[`competition:${right.code}`]));

    if (leftFavorited !== rightFavorited) {
      return rightFavorited - leftFavorited;
    }

    return left.name.localeCompare(right.name);
  });
}

