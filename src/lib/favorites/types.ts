export type FavoriteCompetition = {
  kind: "competition";
  key: `competition:${string}`;
  code: string;
  name: string;
  emblemUrl: string | null;
  country: string | null;
};

export type FavoriteClub = {
  kind: "club";
  key: `club:${string}`;
  canonicalClubKey: string;
  name: string;
  shortName: string | null;
  teamCode: string | null;
  badgeUrl: string | null;
  sportsrcTeamId: number | null;
  lastSeenCompetitionCode: string | null;
};

export type FavoritesSnapshot = {
  version: 1;
  competitions: Record<string, FavoriteCompetition>;
  clubs: Record<string, FavoriteClub>;
  updatedAt: string;
};

