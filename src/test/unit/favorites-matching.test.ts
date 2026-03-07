import {
  matchFixtureAgainstFavorites,
  matchLeagueScoreItemAgainstFavorites,
  sortCompetitionsWithFavoritesFirst,
} from "@/lib/favorites/matching";
import type { FavoritesSnapshot } from "@/lib/favorites/types";
import type { EnrichedMatchCard, LeagueScoreItem, LeagueSummary } from "@/lib/football/types";

const favorites: FavoritesSnapshot = {
  version: 1,
  competitions: {
    "competition:PL": {
      kind: "competition",
      key: "competition:PL",
      code: "PL",
      name: "Premier League",
      emblemUrl: null,
      country: "England",
    },
  },
  clubs: {
    "club:arsenal": {
      kind: "club",
      key: "club:arsenal",
      canonicalClubKey: "arsenal",
      name: "Arsenal",
      shortName: "Arsenal",
      teamCode: "ARS",
      badgeUrl: null,
      sportsrcTeamId: 57,
      lastSeenCompetitionCode: "PL",
    },
  },
  updatedAt: "2026-03-07T00:00:00.000Z",
};

describe("favorites matching", () => {
  it("matches fixtures and live items by competition or club identity", () => {
    const fixture: EnrichedMatchCard = {
      matchId: "fixture-1",
      title: "Arsenal vs Chelsea",
      sport: "football",
      kickoffAt: "2026-03-07T18:00:00.000Z",
      status: "UPCOMING",
      popular: true,
      posterUrl: null,
      teams: {
        home: {
          name: "Arsenal FC",
          shortName: null,
          teamCode: null,
          badgeUrl: null,
          sportsrcTeamId: null,
          canonicalClubKey: "arsenal",
        },
        away: {
          name: "Chelsea",
          shortName: null,
          teamCode: null,
          badgeUrl: null,
          sportsrcTeamId: null,
          canonicalClubKey: "chelsea",
        },
      },
      league: {
        code: "PL",
        name: "Premier League",
        emblemUrl: null,
        country: "England",
      },
      score: null,
      hasStream: false,
      sourceCount: 0,
    };

    const liveItem: LeagueScoreItem = {
      scoreMatchId: "score-1",
      sportsrcMatchId: "fixture-1",
      kickoffAt: "2026-03-07T18:00:00.000Z",
      status: "LIVE",
      tournamentImageUrl: null,
      homeTeam: {
        name: "Arsenal",
        shortName: "Arsenal",
        teamCode: "ARS",
        badgeUrl: null,
        sportsrcTeamId: 57,
        canonicalClubKey: "arsenal",
      },
      awayTeam: {
        name: "Chelsea",
        shortName: "Chelsea",
        teamCode: "CHE",
        badgeUrl: null,
        sportsrcTeamId: 61,
        canonicalClubKey: "chelsea",
      },
      score: {
        home: 1,
        away: 0,
        winner: "HOME_TEAM",
      },
      referee: null,
      league: {
        code: "PL",
        name: "Premier League",
        emblemUrl: null,
        country: "England",
      },
    };

    expect(matchFixtureAgainstFavorites(fixture, favorites)).toBe(true);
    expect(matchLeagueScoreItemAgainstFavorites(liveItem, favorites)).toBe(true);
  });

  it("sorts favorited competitions first without dropping others", () => {
    const leagues: LeagueSummary[] = [
      {
        code: "SA",
        name: "Serie A",
        emblemUrl: null,
        country: "Italy",
      },
      {
        code: "PL",
        name: "Premier League",
        emblemUrl: null,
        country: "England",
      },
    ];

    expect(sortCompetitionsWithFavoritesFirst(leagues, favorites).map((league) => league.code)).toEqual([
      "PL",
      "SA",
    ]);
  });
});

