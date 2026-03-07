import type {
  EnrichedMatchCard,
  LeagueScoreItem,
  LeagueSummary,
  LeagueTablePayload,
  MatchDetail,
  MatchStatus,
  ScoreSummary,
  StreamSource,
  TeamSummary,
} from "@/lib/football/types";
import { legalDisclaimer } from "@/lib/config/site";
import { buildCanonicalClubKey } from "@/lib/favorites/keys";
import type {
  RawFootballDetail,
  RawFootballMatch,
  RawFootballScoreMatch,
  RawFootballTable,
} from "@/lib/sportsrc/raw-types";

function toOptionalUrl(value?: string | null) {
  return value && value.length > 0 ? value : null;
}

function inferTeamName(title: string, side: "home" | "away") {
  const [home, away] = title.split(" vs ");
  const fallback = side === "home" ? home : away;
  return fallback?.trim() || (side === "home" ? "Home side" : "Away side");
}

export function normalizeTeam(team: {
  id?: number | null;
  name?: string | null;
  shortName?: string | null;
  tla?: string | null;
  badge?: string | null;
  crest?: string | null;
}, fallbackName: string): TeamSummary {
  const resolvedName = team.name?.trim() || fallbackName;

  return {
    name: resolvedName,
    shortName: team.shortName?.trim() || null,
    teamCode: team.tla?.trim() || null,
    badgeUrl: toOptionalUrl(team.badge ?? team.crest),
    sportsrcTeamId: typeof team.id === "number" ? team.id : null,
    canonicalClubKey: buildCanonicalClubKey(resolvedName),
  };
}

export function deriveFixtureStatus(kickoffAt: string): MatchStatus {
  const kickoff = new Date(kickoffAt).getTime();
  const now = Date.now();

  if (kickoff > now) {
    return "UPCOMING";
  }

  return "UNKNOWN";
}

export function normalizeScoreStatus(status: string): MatchStatus {
  if (
    ["IN_PLAY", "PAUSED", "LIVE", "SUSPENDED"].includes(status.toUpperCase())
  ) {
    return "LIVE";
  }

  if (["FINISHED", "FULL_TIME"].includes(status.toUpperCase())) {
    return "FINISHED";
  }

  if (["TIMED", "SCHEDULED"].includes(status.toUpperCase())) {
    return "UPCOMING";
  }

  return "UNKNOWN";
}

export function normalizeScoreSummary(
  score?: RawFootballScoreMatch["score"],
): ScoreSummary | null {
  if (!score?.fullTime) {
    return null;
  }

  return {
    home: score.fullTime.home,
    away: score.fullTime.away,
    winner: score.winner ?? null,
  };
}

export function normalizeLeagueSummaryFromScoreMatch(
  match: RawFootballScoreMatch,
): LeagueSummary {
  return {
    code: match.competition.code,
    name: match.competition.name,
    emblemUrl: toOptionalUrl(match.competition.emblem),
    country: match.area.name,
  };
}

export function normalizeLeagueSummaryFromTable(
  table: RawFootballTable,
): LeagueSummary {
  return {
    code: table.competition.code,
    name: table.competition.name,
    emblemUrl: toOptionalUrl(table.competition.emblem),
    country: table.area.name,
  };
}

export function sortSources(
  sources: RawFootballDetail["sources"],
): StreamSource[] {
  return [...sources]
    .sort((left, right) => {
      if (left.hd !== right.hd) {
        return Number(right.hd) - Number(left.hd);
      }

      if ((right.viewers ?? 0) !== (left.viewers ?? 0)) {
        return (right.viewers ?? 0) - (left.viewers ?? 0);
      }

      return left.streamNo - right.streamNo;
    })
    .map((source) => ({
      id: source.id,
      streamNo: source.streamNo,
      provider: source.source,
      language: source.language ?? null,
      hd: source.hd,
      viewers: source.viewers ?? null,
      embedUrl: source.embedUrl,
    }));
}

export function normalizeFixture(
  fixture: RawFootballMatch,
  options?: {
    league?: LeagueSummary | null;
    score?: ScoreSummary | null;
    status?: MatchStatus;
    hasStream?: boolean;
    sourceCount?: number;
  },
): EnrichedMatchCard {
  return {
    matchId: fixture.id,
    title: fixture.title,
    sport: "football",
    kickoffAt: new Date(fixture.date).toISOString(),
    status: options?.status ?? deriveFixtureStatus(new Date(fixture.date).toISOString()),
    popular: fixture.popular,
    posterUrl: toOptionalUrl(fixture.poster),
    teams: {
      home: normalizeTeam(fixture.teams.home, inferTeamName(fixture.title, "home")),
      away: normalizeTeam(fixture.teams.away, inferTeamName(fixture.title, "away")),
    },
    league: options?.league ?? null,
    score: options?.score ?? null,
    hasStream: options?.hasStream ?? false,
    sourceCount: options?.sourceCount ?? 0,
  };
}

export function normalizeMatchDetail(
  detail: RawFootballDetail,
  options?: {
    league?: LeagueSummary | null;
    score?: ScoreSummary | null;
    status?: MatchStatus;
  },
): MatchDetail {
  const sources = sortSources(detail.sources);

  return {
    ...normalizeFixture(detail, {
      league: options?.league ?? null,
      score: options?.score ?? null,
      status: options?.status ?? deriveFixtureStatus(new Date(detail.date).toISOString()),
      hasStream: sources.length > 0,
      sourceCount: sources.length,
    }),
    sources,
    selectedSource: sources[0] ?? null,
    disclaimer: legalDisclaimer,
    dataQualityWarning: null,
  };
}

export function normalizeLeagueTable(table: RawFootballTable): LeagueTablePayload {
  const rows =
    table.standings.find((standing) => standing.type === "TOTAL")?.table ??
    table.standings[0]?.table ??
    [];

  return {
    league: normalizeLeagueSummaryFromTable(table),
    season: {
      label: table.filters.season ?? table.season.startDate.slice(0, 4),
      currentMatchday: table.season.currentMatchday ?? null,
      startDate: table.season.startDate,
      endDate: table.season.endDate,
    },
    rows: rows.map((row) => ({
      position: row.position,
      teamName: row.team.name ?? row.team.shortName ?? "Unknown club",
      teamShortName:
        row.team.shortName ?? row.team.name ?? "Unknown club",
      teamCode: row.team.tla ?? "TBD",
      crestUrl: toOptionalUrl(row.team.crest),
      sportsrcTeamId: row.team.id,
      canonicalClubKey: buildCanonicalClubKey(
        row.team.name ?? row.team.shortName ?? "Unknown club",
      ),
      played: row.playedGames,
      won: row.won,
      draw: row.draw,
      lost: row.lost,
      points: row.points,
      goalsFor: row.goalsFor,
      goalsAgainst: row.goalsAgainst,
      goalDifference: row.goalDifference,
    })),
    lastUpdated: table.last_updated ?? null,
  };
}

export function normalizeLeagueScoreItem(
  match: RawFootballScoreMatch,
  sportsrcMatchId: string | null,
  options?: {
    tournamentImageUrl?: string | null;
  },
): LeagueScoreItem {
  const league = normalizeLeagueSummaryFromScoreMatch(match);

  return {
    scoreMatchId: String(match.id),
    sportsrcMatchId,
    kickoffAt: match.utcDate,
    status: normalizeScoreStatus(match.status),
    tournamentImageUrl: options?.tournamentImageUrl ?? league.emblemUrl ?? null,
    homeTeam: normalizeTeam(
      match.homeTeam,
      match.homeTeam.shortName ?? match.homeTeam.name ?? "Home side",
    ),
    awayTeam: normalizeTeam(
      match.awayTeam,
      match.awayTeam.shortName ?? match.awayTeam.name ?? "Away side",
    ),
    score: normalizeScoreSummary(match.score) ?? {
      home: null,
      away: null,
      winner: null,
    },
    referee: match.referees[0]?.name ?? null,
    league,
  };
}
