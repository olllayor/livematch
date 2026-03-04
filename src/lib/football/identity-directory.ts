import pLimit from "p-limit";

import { AppError } from "@/lib/http/errors";
import type { LeagueSummary } from "@/lib/football/types";
import { normalizeComparableName } from "@/lib/football/reconcile";
import {
  normalizeLeagueSummaryFromScoreMatch,
  normalizeLeagueSummaryFromTable,
} from "@/lib/sportsrc/normalizers";
import type {
  RawFootballScores,
  RawFootballTable,
  RawLeague,
} from "@/lib/sportsrc/raw-types";

const MAX_CONCURRENCY = 4;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

type IdentityCacheEntry = {
  directory: IdentityDirectory;
  upstreamLastUpdated?: string;
  updatedAt: number;
};

type LeagueIdentitySnapshot = {
  leagueCode: string;
  table: RawFootballTable | null;
  scores: RawFootballScores | null;
  lastUpdated: string | null;
};

export type IdentityDirectory = {
  leaguesByCode: Record<string, LeagueSummary>;
  teamBadgeByName: Record<string, string | null>;
};

let identityCache: IdentityCacheEntry | null = null;

function optionalUrl(value?: string | null) {
  return value && value.length > 0 ? value : null;
}

function maxIsoDate(values: Array<string | null | undefined>) {
  return values
    .filter((value): value is string => Boolean(value))
    .sort((left, right) => new Date(right).getTime() - new Date(left).getTime())[0];
}

function mergeLeagueSummary(
  current: LeagueSummary | undefined,
  incoming: LeagueSummary,
): LeagueSummary {
  if (!current) {
    return incoming;
  }

  return {
    code: incoming.code || current.code,
    name: incoming.name || current.name,
    emblemUrl: incoming.emblemUrl ?? current.emblemUrl ?? null,
    country: incoming.country ?? current.country ?? null,
  };
}

export function createIdentityDirectoryBase(leagues: RawLeague[]): IdentityDirectory {
  return {
    leaguesByCode: Object.fromEntries(
      leagues.map((league) => [
        league.id,
        {
          code: league.id,
          name: league.name,
          emblemUrl: null,
          country: null,
        },
      ]),
    ),
    teamBadgeByName: {},
  };
}

export function registerTeamBadgeCandidate(
  directory: IdentityDirectory,
  teamName: string | null | undefined,
  badgeUrl: string | null | undefined,
) {
  const normalizedName = normalizeComparableName(teamName);
  const normalizedBadge = optionalUrl(badgeUrl);

  if (!normalizedName || !normalizedBadge) {
    return;
  }

  const current = directory.teamBadgeByName[normalizedName];

  if (typeof current === "undefined") {
    directory.teamBadgeByName[normalizedName] = normalizedBadge;
    return;
  }

  if (current !== normalizedBadge) {
    directory.teamBadgeByName[normalizedName] = null;
  }
}

export function resolveTeamBadgeForName(
  directory: IdentityDirectory,
  teamName: string | null | undefined,
) {
  const normalizedName = normalizeComparableName(teamName);

  if (!normalizedName) {
    return null;
  }

  return optionalUrl(directory.teamBadgeByName[normalizedName]);
}

export function resolveTournamentImageUrl(
  leagueEmblemUrl: string | null | undefined,
  fixturePosterUrl: string | null | undefined,
) {
  return optionalUrl(leagueEmblemUrl) ?? optionalUrl(fixturePosterUrl) ?? null;
}

export function buildIdentityDirectoryFromSnapshots(
  leagues: RawLeague[],
  snapshots: LeagueIdentitySnapshot[],
): IdentityDirectory {
  const directory = createIdentityDirectoryBase(leagues);

  snapshots.forEach((snapshot) => {
    if (snapshot.table) {
      const leagueSummary = normalizeLeagueSummaryFromTable(snapshot.table);
      directory.leaguesByCode[leagueSummary.code] = mergeLeagueSummary(
        directory.leaguesByCode[leagueSummary.code],
        leagueSummary,
      );

      const rows =
        snapshot.table.standings.find((standing) => standing.type === "TOTAL")
          ?.table ??
        snapshot.table.standings[0]?.table ??
        [];

      rows.forEach((row) => {
        registerTeamBadgeCandidate(
          directory,
          row.team.name ?? row.team.shortName ?? null,
          row.team.crest ?? null,
        );
      });
    }

    if (snapshot.scores) {
      const matches = [...snapshot.scores.live, ...snapshot.scores.finished];

      if (matches.length > 0) {
        const leagueSummary = normalizeLeagueSummaryFromScoreMatch(matches[0]);
        directory.leaguesByCode[leagueSummary.code] = mergeLeagueSummary(
          directory.leaguesByCode[leagueSummary.code],
          leagueSummary,
        );
      }

      matches.forEach((match) => {
        registerTeamBadgeCandidate(
          directory,
          match.homeTeam.name ?? match.homeTeam.shortName ?? null,
          match.homeTeam.crest ?? null,
        );
        registerTeamBadgeCandidate(
          directory,
          match.awayTeam.name ?? match.awayTeam.shortName ?? null,
          match.awayTeam.crest ?? null,
        );
      });
    }
  });

  return directory;
}

async function fetchLeagueIdentitySnapshot(
  league: RawLeague,
): Promise<LeagueIdentitySnapshot> {
  const { getFootballLeagueScores, getFootballLeagueTable } = await import(
    "@/lib/sportsrc/client"
  );

  try {
    const table = await getFootballLeagueTable(league.id);

    return {
      leagueCode: league.id,
      table,
      scores: null,
      lastUpdated: table.last_updated ?? null,
    };
  } catch {
    const scores = await getFootballLeagueScores(league.id);

    return {
      leagueCode: league.id,
      table: null,
      scores,
      lastUpdated: scores.last_updated ?? null,
    };
  }
}

async function buildIdentityDirectoryFromUpstream(leagues: RawLeague[]) {
  const limit = pLimit(MAX_CONCURRENCY);

  const settled = await Promise.allSettled(
    leagues.map((league) =>
      limit(async () => fetchLeagueIdentitySnapshot(league)),
    ),
  );

  const successes = settled
    .filter(
      (
        result,
      ): result is PromiseFulfilledResult<LeagueIdentitySnapshot> =>
        result.status === "fulfilled",
    )
    .map((result) => result.value);

  const failedCount = settled.length - successes.length;
  const failureRatio = settled.length === 0 ? 1 : failedCount / settled.length;

  if (successes.length === 0 || failureRatio > 0.4) {
    throw new AppError(
      "UPSTREAM_UNAVAILABLE",
      "Too many SportSRC league identity requests failed.",
      503,
      { failedCount, total: settled.length },
    );
  }

  return {
    directory: buildIdentityDirectoryFromSnapshots(leagues, successes),
    degraded: failedCount > 0,
    upstreamLastUpdated: maxIsoDate(successes.map((result) => result.lastUpdated)),
  };
}

export async function getIdentityDirectory(leagues: RawLeague[]) {
  const now = Date.now();

  if (identityCache && now - identityCache.updatedAt < CACHE_TTL_MS) {
    return {
      directory: identityCache.directory,
      degraded: false,
      stale: false,
      upstreamLastUpdated: identityCache.upstreamLastUpdated,
    };
  }

  try {
    const built = await buildIdentityDirectoryFromUpstream(leagues);
    identityCache = {
      directory: built.directory,
      upstreamLastUpdated: built.upstreamLastUpdated,
      updatedAt: now,
    };

    return {
      ...built,
      stale: false,
    };
  } catch {
    if (identityCache) {
      return {
        directory: identityCache.directory,
        degraded: true,
        stale: true,
        upstreamLastUpdated: identityCache.upstreamLastUpdated,
      };
    }

    return {
      directory: createIdentityDirectoryBase(leagues),
      degraded: true,
      stale: true,
    };
  }
}

export function __resetIdentityDirectoryCacheForTests() {
  identityCache = null;
}
