import type { ApiMeta } from "@/lib/http/api-response";

export type MatchStatus = "UPCOMING" | "LIVE" | "FINISHED" | "UNKNOWN";

export type TeamSummary = {
  name: string;
  shortName: string | null;
  teamCode: string | null;
  badgeUrl: string | null;
  sportsrcTeamId: number | null;
  canonicalClubKey: string;
};

export type ScoreSummary = {
  home: number | null;
  away: number | null;
  winner: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null;
};

export type LeagueSummary = {
  code: string;
  name: string;
  emblemUrl: string | null;
  country: string | null;
};

export type StreamSource = {
  id: string;
  streamNo: number;
  provider: string;
  language: string | null;
  hd: boolean;
  viewers: number | null;
  embedUrl: string;
};

export type EnrichedMatchCard = {
  matchId: string;
  title: string;
  sport: "football";
  kickoffAt: string;
  status: MatchStatus;
  popular: boolean;
  posterUrl: string | null;
  teams: {
    home: TeamSummary;
    away: TeamSummary;
  };
  league: LeagueSummary | null;
  score: ScoreSummary | null;
  hasStream: boolean;
  sourceCount: number;
};

export type MatchDetail = EnrichedMatchCard & {
  sources: StreamSource[];
  selectedSource: StreamSource | null;
  disclaimer: string;
  dataQualityWarning: string | null;
};

export type LeagueTableRow = {
  position: number;
  teamName: string;
  teamShortName: string;
  teamCode: string;
  crestUrl: string | null;
  sportsrcTeamId: number | null;
  canonicalClubKey: string;
  played: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
};

export type LeagueScoreItem = {
  scoreMatchId: string;
  sportsrcMatchId: string | null;
  kickoffAt: string;
  status: MatchStatus;
  tournamentImageUrl: string | null;
  homeTeam: TeamSummary;
  awayTeam: TeamSummary;
  score: ScoreSummary;
  referee: string | null;
  league: LeagueSummary;
};

export type HomePayload = {
  featuredMatch: EnrichedMatchCard | null;
  liveMatches: LeagueScoreItem[];
  popularMatches: EnrichedMatchCard[];
  upcomingMatches: EnrichedMatchCard[];
  leagues: LeagueSummary[];
  searchFixtures: EnrichedMatchCard[];
};

export type LivePayload = {
  featuredMatch: EnrichedMatchCard | null;
  liveMatches: LeagueScoreItem[];
  leagues: LeagueSummary[];
};

export type LeagueTablePayload = {
  league: LeagueSummary;
  season: {
    label: string;
    currentMatchday: number | null;
    startDate: string;
    endDate: string;
  };
  rows: LeagueTableRow[];
  lastUpdated: string | null;
};

export type LeagueScoresPayload = {
  league: LeagueSummary | null;
  liveMatches: LeagueScoreItem[];
  finishedMatches: LeagueScoreItem[];
  lastUpdated: string | null;
};

export type MatchPayload = {
  match: MatchDetail;
  scoreContext: LeagueScoreItem | null;
  relatedMatches: EnrichedMatchCard[];
};

export type MultiviewUnavailableReason =
  | "NOT_FOUND"
  | "UPSTREAM_UNAVAILABLE"
  | "UPSTREAM_INVALID"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export type MultiviewUnavailableItem = {
  matchId: string;
  reason: MultiviewUnavailableReason;
  message: string;
};

export type MultiviewMatchItem = {
  match: MatchDetail;
  scoreContext: LeagueScoreItem | null;
};

export type MultiviewPayload = {
  items: MultiviewMatchItem[];
  unavailable: MultiviewUnavailableItem[];
};

export type ServicePayload<T> = {
  data: T;
  meta: ApiMeta;
};
